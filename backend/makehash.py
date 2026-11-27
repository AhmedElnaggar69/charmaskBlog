"""Run once:  python make_hash.py
Prints the two secret lines to paste into your .env file."""
import getpass
import secrets

from pwdlib import PasswordHash

password = getpass.getpass("Choose the admin password: ")
if password != getpass.getpass("Repeat it: "):
    raise SystemExit("Passwords don't match.")
if len(password) < 9:
    raise SystemExit("Use at least 9 characters.")

print("\nPaste these into .env:\n")
print(f"ADMIN_PASSWORD_HASH='{PasswordHash.recommended().hash(password)}'")
print(f"SECRET_KEY={secrets.token_hex(32)}")