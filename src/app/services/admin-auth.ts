import {isPlatformBrowser} from '@angular/common';
import {Injectable, PLATFORM_ID, inject, signal} from '@angular/core';

const ADMIN_CREDENTIAL_KEY = 'bo-portfolio-admin-cred-v1';
const PBKDF2_ITERATIONS = 120_000;

interface StoredCredential {
  saltHex: string;
  hashHex: string;
  iterations: number;
}

/**
 * Local-only passphrase gate for the static /admin studio (zero database).
 * Passphrases are never stored in plaintext and unlock state lives solely in memory.
 */
@Injectable({providedIn: 'root'})
export class AdminAuth {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly hasConfiguredPassphrase = signal(false);
  readonly isUnlocked = signal(false);

  constructor() {
    if (this.isBrowser) {
      this.hasConfiguredPassphrase.set(this.readStoredCredential() !== null);
    }
  }

  async setupPassphrase(passphrase: string): Promise<boolean> {
    const clean = passphrase.trim();
    if (!this.isBrowser || clean.length < 6) {
      return false;
    }
    const existing = this.readStoredCredential();
    if (existing !== null) {
      return false;
    }

    const salt = new Uint8Array(16);
    crypto.getRandomValues(salt);
    const hashHex = await this.deriveHashHex(
      clean,
      salt,
      PBKDF2_ITERATIONS,
    );
    const record: StoredCredential = {
      saltHex: this.bytesToHex(salt),
      hashHex,
      iterations: PBKDF2_ITERATIONS,
    };

    try {
      window.localStorage.setItem(ADMIN_CREDENTIAL_KEY, JSON.stringify(record));
    } catch {
      return false;
    }

    this.hasConfiguredPassphrase.set(true);
    this.isUnlocked.set(true);
    return true;
  }

  async unlock(passphrase: string): Promise<boolean> {
    const clean = passphrase.trim();
    if (!this.isBrowser || !clean) {
      return false;
    }
    const record = this.readStoredCredential();
    if (!record) {
      return false;
    }

    const salt = this.hexToBytes(record.saltHex);
    const candidateHex = await this.deriveHashHex(
      clean,
      salt,
      record.iterations,
    );
    const matched = this.timingSafeEqualHex(candidateHex, record.hashHex);
    if (matched) {
      this.isUnlocked.set(true);
    }
    return matched;
  }

  lock(): void {
    this.isUnlocked.set(false);
  }

  resetPassphrase(): void {
    if (this.isBrowser) {
      try {
        window.localStorage.removeItem(ADMIN_CREDENTIAL_KEY);
      } catch {
        // Ignore storage restrictions
      }
    }
    this.hasConfiguredPassphrase.set(false);
    this.isUnlocked.set(false);
  }

  private readStoredCredential(): StoredCredential | null {
    try {
      const raw = window.localStorage.getItem(ADMIN_CREDENTIAL_KEY);
      if (!raw) {
        return null;
      }
      const parsed: unknown = JSON.parse(raw);
      if (
        typeof parsed !== 'object' ||
        parsed === null ||
        Array.isArray(parsed)
      ) {
        return null;
      }
      const rec = parsed as Record<string, unknown>;
      const saltHex = typeof rec['saltHex'] === 'string' ? rec['saltHex'] : '';
      const hashHex = typeof rec['hashHex'] === 'string' ? rec['hashHex'] : '';
      const iterations =
        typeof rec['iterations'] === 'number' &&
        Number.isFinite(rec['iterations']) &&
        rec['iterations'] >= 10_000
          ? rec['iterations']
          : 0;
      if (!saltHex || !hashHex || iterations === 0) {
        return null;
      }
      return {saltHex, hashHex, iterations};
    } catch {
      return null;
    }
  }

  private async deriveHashHex(
    passphrase: string,
    salt: Uint8Array<ArrayBuffer>,
    iterations: number,
  ): Promise<string> {
    const encoder = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      encoder.encode(passphrase),
      'PBKDF2',
      false,
      ['deriveBits'],
    );
    const derivedBits = await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt,
        iterations,
        hash: 'SHA-256',
      },
      keyMaterial,
      256,
    );
    return this.bytesToHex(new Uint8Array(derivedBits));
  }

  private timingSafeEqualHex(a: string, b: string): boolean {
    if (a.length !== b.length) {
      return false;
    }
    let diff = 0;
    for (let i = 0; i < a.length; i += 1) {
      diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }
    return diff === 0;
  }

  private bytesToHex(bytes: Uint8Array): string {
    return Array.from(bytes)
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }

  private hexToBytes(hex: string): Uint8Array<ArrayBuffer> {
    const length = Math.floor(hex.length / 2);
    const buffer = new ArrayBuffer(length);
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < length; i += 1) {
      bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    }
    return bytes;
  }
}
