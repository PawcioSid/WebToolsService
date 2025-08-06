from sqlalchemy.exc import SQLAlchemyError

from sqlalchemy.orm import Session
from models import Location  # Załóżmy, że masz model Location

def get_location(session: Session):
    """Pobiera wszystkie lokalizacje z bazy danych"""
    try:
        return session.query(Location).all()  # Używamy sesji do pobrania lokalizacji
    except Exception as e:
        print(f"Błąd podczas pobierania lokalizacji: {e}")
        return []

def save_location(session: Session, location):
    try:
        session.add(location)
        session.commit()
    except Exception as e:
        session.rollback()
        raise e

def delete_location(session: Session, location: Location):
    """Usuwa pracownika"""
    try:
        session.delete(location)
        session.commit()
    except SQLAlchemyError as e:
        session.rollback()
        raise Exception("Błąd podczas usuwania pracownika") from e

def update_location(session: Session, location: Location):
    """Aktualizuje dane pracownika"""
    try:
        session.merge(location)
        session.commit()
    except SQLAlchemyError as e:
        session.rollback()
        raise Exception("Błąd podczas aktualizacji pracownika") from e

