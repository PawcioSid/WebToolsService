# pip install SQLAlchemy
# pip install mysql-connector-python

# pip install SQLAlchemy
# pip install mysql-connector-python

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Jeden wspólny silnik dla wszystkich tabel
DATABASE_URL = "sqlite:///toolsdatabase.db"
shared_engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})

# Zachowanie oddzielnych nazw sesji, ale wszystkie wskazują na tę samą bazę
WorkersSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=shared_engine)
LocationsSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=shared_engine)
InstructionsSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=shared_engine)
UsersSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=shared_engine)
ToolsSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=shared_engine)  # NOWE

# Przykładowe sesje - nie musisz zmieniać w innych plikach
workers_session = WorkersSessionLocal()
locations_session = LocationsSessionLocal()
instructions_session = InstructionsSessionLocal()
users_session = UsersSessionLocal()
tools_session = ToolsSessionLocal()  # NOWE

workers_engine = shared_engine
locations_engine = shared_engine
instructions_engine = shared_engine
users_engine = shared_engine
tools_engine = shared_engine  # NOWE



# # Przykładowe sesje
# workers_session = WorkersSessionLocal()
# locations_session = LocationsSessionLocal()
# instructions_session = InstructionsSessionLocal()
# users_session = UsersSessionLocal()
# # mysql_session = MySQLSessionLocal()


