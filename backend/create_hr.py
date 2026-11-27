from getpass import getpass

from database import initialize_database
from models import create_hr


def main():
    initialize_database()
    name = input("HR full name: ").strip()
    email = input("HR email: ").strip()
    password = getpass("Choose a password (8+ characters): ")
    try:
        user = create_hr(name, email, password)
    except ValueError as error:
        print(error)
        return
    print(f"HR account created for {user['email']}.")


if __name__ == "__main__":
    main()
