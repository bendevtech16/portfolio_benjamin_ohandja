import {TestBed} from '@angular/core/testing';
import {AdminAuth} from './admin-auth';

describe('AdminAuth', () => {
  let auth: AdminAuth;

  beforeEach(() => {
    window.localStorage.clear();
    TestBed.configureTestingModule({});
    auth = TestBed.inject(AdminAuth);
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it('starts locked with no configured passphrase', () => {
    expect(auth.hasConfiguredPassphrase()).toBe(false);
    expect(auth.isUnlocked()).toBe(false);
  });

  it('rejects short passphrases during setup', async () => {
    const created = await auth.setupPassphrase('123');
    expect(created).toBe(false);
    expect(auth.hasConfiguredPassphrase()).toBe(false);
    expect(auth.isUnlocked()).toBe(false);
  });

  it('hashes passphrase, verifies unlock, and locks cleanly', async () => {
    const created = await auth.setupPassphrase('secret-portfolio-2026');
    expect(created).toBe(true);
    expect(auth.hasConfiguredPassphrase()).toBe(true);
    expect(auth.isUnlocked()).toBe(true);

    // Ensure plaintext passphrase is never stored
    const stored = JSON.stringify(window.localStorage);
    expect(stored).not.toContain('secret-portfolio-2026');

    auth.lock();
    expect(auth.isUnlocked()).toBe(false);

    expect(await auth.unlock('wrong-passphrase')).toBe(false);
    expect(auth.isUnlocked()).toBe(false);

    expect(await auth.unlock('secret-portfolio-2026')).toBe(true);
    expect(auth.isUnlocked()).toBe(true);
  });
});
