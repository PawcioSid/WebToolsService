from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session
from models import User

def get_users(session: Session):
    """Pobiera wszystkich użytkowników z bazy danych"""
    try:
        return session.query(User).all()
    except Exception as e:
        print(f"Błąd podczas pobierania użytkowników: {e}")
        return []

def save_user(session: Session, user: User):
    """Zapisuje nowego użytkownika"""
    try:
        session.add(user)
        session.commit()
    except Exception as e:
        session.rollback()
        raise e

def delete_user(session: Session, user: User):
    """Usuwa użytkownika"""
    try:
        session.delete(user)
        session.commit()
    except SQLAlchemyError as e:
        session.rollback()
        raise Exception("Błąd podczas usuwania użytkownika") from e

def update_user(session: Session, user: User):
    """Aktualizuje dane użytkownika"""
    try:
        session.merge(user)
        session.commit()
    except SQLAlchemyError as e:
        session.rollback()
        raise Exception("Błąd podczas aktualizacji użytkownika") from e

