from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session
from models import Worker

def get_worker(session: Session):
    """Pobiera wszystkich pracowników z bazy danych"""
    try:
        return session.query(Worker).all()
    except Exception as e:
        print(f"Błąd podczas pobierania pracowników: {e}")
        return []

def save_worker(session: Session, worker: Worker):
    """Zapisuje nowego pracownika"""
    try:
        session.add(worker)
        session.commit()
    except Exception as e:
        session.rollback()
        raise e

def delete_worker(session: Session, worker: Worker):
    """Usuwa pracownika"""
    try:
        session.delete(worker)
        session.commit()
    except SQLAlchemyError as e:
        session.rollback()
        raise Exception("Błąd podczas usuwania pracownika") from e

def update_worker(session: Session, worker: Worker):
    """Aktualizuje dane pracownika"""
    try:
        session.merge(worker)
        session.commit()
    except SQLAlchemyError as e:
        session.rollback()
        raise Exception("Błąd podczas aktualizacji pracownika") from e

