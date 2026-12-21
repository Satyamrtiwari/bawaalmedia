import getpass
import sys

from app.core.security import hash_password


def main() -> int:
    password = getpass.getpass("Enter password to hash (Argon2id): ")
    if len(password) < 10:
        print("ERROR: Password must be at least 10 characters long.")
        return 1
    confirm = getpass.getpass("Confirm password: ")
    if password != confirm:
        print("ERROR: Passwords do not match.")
        return 1
    print(hash_password(password))
    return 0


if __name__ == "__main__":
    sys.exit(main())
