from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session
from models import Tool  # Upewnij się, że model Tool jest zaimportowany

def get_tools(session: Session):
    """Pobiera wszystkie narzędzia z bazy danych."""
    try:
        return session.query(Tool).all()
    except SQLAlchemyError as e:
        print(f"Błąd podczas pobierania narzędzi: {e}")
        return []

def save_tool(session: Session, tool: Tool):
    """Zapisuje nowe narzędzie do bazy danych."""
    try:
        session.add(tool)
        session.commit()
    except SQLAlchemyError as e:
        session.rollback()
        raise Exception("Błąd podczas zapisywania narzędzia") from e

def delete_tool(session: Session, tool: Tool):
    """Usuwa istniejące narzędzie z bazy danych."""
    try:
        session.delete(tool)
        session.commit()
    except SQLAlchemyError as e:
        session.rollback()
        raise Exception("Błąd podczas usuwania narzędzia") from e

def update_tool(session: Session, tool: Tool):
    """Aktualizuje dane istniejącego narzędzia w bazie danych."""
    try:
        session.merge(tool)
        session.commit()
    except SQLAlchemyError as e:
        session.rollback()
        raise Exception("Błąd podczas aktualizacji narzędzia") from e
