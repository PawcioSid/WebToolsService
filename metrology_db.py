from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session
from models import MetrologyCharacteristic


def save_metrology_characteristic(session: Session, characteristic: MetrologyCharacteristic):
    """Zapisuje charakterystykę metrologiczną do bazy danych."""
    try:
        session.add(characteristic)
        session.commit()
    except SQLAlchemyError as e:
        session.rollback()
        raise Exception("Błąd podczas zapisu charakterystyki metrologicznej") from e


def get_instruction_metrology(session: Session, instruction_id: int):
    """Zwraca listę charakterystyk metrologicznych dla podanej instrukcji."""
    try:
        return session.query(MetrologyCharacteristic).filter_by(instruction_id=instruction_id).all()
    except SQLAlchemyError as e:
        raise Exception("Błąd podczas pobierania charakterystyk metrologicznych") from e


def update_metrology_characteristic(session: Session, characteristic: MetrologyCharacteristic):
    """Aktualizuje charakterystykę metrologiczną."""
    try:
        session.merge(characteristic)
        session.commit()
    except SQLAlchemyError as e:
        session.rollback()
        raise Exception("Błąd podczas aktualizacji charakterystyki metrologicznej") from e


def delete_metrology_characteristic(session: Session, characteristic: MetrologyCharacteristic):
    """Usuwa charakterystykę metrologiczną."""
    try:
        session.delete(characteristic)
        session.commit()
    except SQLAlchemyError as e:
        session.rollback()
        raise Exception("Błąd podczas usuwania charakterystyki metrologicznej") from e
