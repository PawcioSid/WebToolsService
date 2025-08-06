from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session
from models import Instruction

def get_instructions(session: Session):
    """Pobiera wszystkie instrukcje z bazy danych."""
    try:
        return session.query(Instruction).all()
    except SQLAlchemyError as e:
        print(f"Błąd podczas pobierania instrukcji: {e}")
        return []

def save_instruction(session: Session, instruction: Instruction):
    """Zapisuje nową instrukcję do bazy danych."""
    try:
        session.add(instruction)
        session.commit()
    except SQLAlchemyError as e:
        session.rollback()
        raise Exception("Błąd podczas zapisywania instrukcji") from e

def delete_instruction(session: Session, instruction: Instruction):
    """Usuwa istniejącą instrukcję z bazy danych."""
    try:
        session.delete(instruction)
        session.commit()
    except SQLAlchemyError as e:
        session.rollback()
        raise Exception("Błąd podczas usuwania instrukcji") from e

def update_instruction(session: Session, instruction: Instruction):
    """Aktualizuje dane istniejącej instrukcji w bazie danych."""
    try:
        session.merge(instruction)
        session.commit()
    except SQLAlchemyError as e:
        session.rollback()
        raise Exception("Błąd podczas aktualizacji instrukcji") from e
