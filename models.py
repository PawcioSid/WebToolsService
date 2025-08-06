from sqlalchemy import Column, Integer, Text, ForeignKey, Date, Float
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
import json

Base = declarative_base()

# Istniejące klasy...

class Worker(Base):
    __tablename__ = 'workers'
    worker_id = Column(Integer, primary_key=True, autoincrement=True, nullable=False)
    name = Column(Text, nullable=False)
    surname = Column(Text, nullable=False)
    nickname = Column(Text, nullable=False)
    email = Column(Text, nullable=False)
    workers_position = Column(Text, nullable=False)
    location = Column(Text, nullable=False)

    def __str__(self):
        return f"{self.worker_id}, {self.name}, {self.surname}, {self.nickname}, {self.email}, {self.workers_position}, {self.location}"

    def to_dict(self):
        return {
            'worker_id': self.worker_id,
            'name': self.name,
            'surname': self.surname,
            'nickname': self.nickname,
            'email': self.email,
            'workers_position': self.workers_position,
            'location': self.location
        }


class Location(Base):
    __tablename__ = 'locations'
    location_id = Column(Integer, primary_key=True, autoincrement=True, nullable=False)
    city = Column(Text, nullable=False)
    country = Column(Text, nullable=False)
    postal_code = Column(Text, nullable=False)
    department = Column(Text, nullable=False)
    location_name = Column(Text, nullable=False)

    def __str__(self):
        return f"{self.location_id}, {self.city}, {self.country}, {self.postal_code}, {self.department}, {self.location_name}"

    def to_dict(self):
        return {
            'location_id': self.location_id,
            'city': self.city,
            'country': self.country,
            'postal_code': self.postal_code,
            'department': self.department,
            'location_name': self.location_name
        }

# NOWE KLASY:

class Instruction(Base):
    __tablename__ = 'instructions'
    id = Column(Integer, primary_key=True, autoincrement=True)
    instruction_name = Column(Text, nullable=False)
    author = Column(Text)
    edition_number = Column(Text)
    date_added = Column(Text)
    requirements = Column(Text)
    procedure_description = Column(Text)
    descriptive_characteristic = Column(Text)
    compliance_status = Column(Text)

    # Relacja 1:N z metrologią
    metrology_characteristics = relationship("MetrologyCharacteristic", back_populates="instruction", cascade="all, delete-orphan")

    def __str__(self):
        return f"{self.id}, {self.instruction_name}, {self.author}"

    def to_dict(self):
        return {
            'id': self.id,
            'instruction_name': self.instruction_name,
            'author': self.author,
            'edition_number': self.edition_number,
            'date_added': self.date_added,
            'requirements': self.requirements,
            'procedure_description': self.procedure_description,
            'descriptive_characteristic': self.descriptive_characteristic,
            'compliance_status': self.compliance_status,
            'metrology_characteristics': [m.to_dict() for m in self.metrology_characteristics]
        }


class MetrologyCharacteristic(Base):
    __tablename__ = 'metrology_characteristics'
    id = Column(Integer, primary_key=True, autoincrement=True)
    instruction_id = Column(Integer, ForeignKey('instructions.id', ondelete='CASCADE'), nullable=False)

    name = Column(Text, nullable=False)
    standard_value = Column(Text)
    tol_minus = Column(Text)
    tol_plus = Column(Text)
    unit = Column(Text)

    min_value = Column(Float)
    max_value = Column(Float)

    instruction = relationship("Instruction", back_populates="metrology_characteristics")

    def __str__(self):
        return f"{self.name}, {self.standard_value}, {self.tol_minus}, {self.tol_plus}, {self.unit}, {self.min_value}, {self.max_value}"

    def to_dict(self):
        return {
            'id': self.id,
            'instruction_id': self.instruction_id,
            'name': self.name,
            'standard_value': self.standard_value,
            'tol_minus': self.tol_minus,
            'tol_plus': self.tol_plus,
            'unit': self.unit,
            'min_value': self.min_value,
            'max_value': self.max_value
        }


class User(Base):
    __tablename__ = 'users'

    user_id = Column(Integer, primary_key=True, autoincrement=True, nullable=False)
    name = Column(Text, nullable=False)
    surname = Column(Text, nullable=False)
    nickname = Column(Text, nullable=False)
    email = Column(Text, nullable=False)
    users_position = Column(Text, nullable=False)  # zachowujemy spójność z frontendem
    location = Column(Text)

    def __str__(self):
        return f"{self.user_id}, {self.name}, {self.surname}, {self.nickname}, {self.email}, {self.users_position}, {self.location}"

    def to_dict(self):
        return {
            'user_id': self.user_id,
            'name': self.name,
            'surname': self.surname,
            'nickname': self.nickname,
            'email': self.email,
            'users_position': self.users_position,
            'location': self.location
        }


class Tool(Base):
    __tablename__ = 'tools'
    tool_id = Column(Text, primary_key=True, nullable=False)
    serial_number = Column(Text)
    tool_type = Column(Text)
    instruction_name = Column(Text)
    manufacturer = Column(Text)
    model = Column(Text)
    location_name = Column(Text)
    user_nickname = Column(Text)
    entered_by_nickname = Column(Text)
    extra_info = Column(Text)
    interval = Column(Integer)  # Kalibracja co ile miesięcy
    status = Column(Text)
    tech_condition = Column(Text)  # Nadal osobna kolumna
    calibration_date = Column(Date)  # Ostatnia data kalibracji
    metrology_characteristics = Column(Text)  # Przechowuje JSON z charakterystykami metrologicznymi
    additional_info = Column(Text)  # Tutaj będą przechowywane dodatkowe informacje jako string

    def to_dict(self):
        return {
            'tool_id': self.tool_id,
            'serial_number': self.serial_number,
            'tool_type': self.tool_type,
            'instruction_name': self.instruction_name,
            'manufacturer': self.manufacturer,
            'model': self.model,
            'location_name': self.location_name,
            'user_nickname': self.user_nickname,
            'entered_by_nickname': self.entered_by_nickname,
            'extra_info': self.extra_info,
            'interval': self.interval,
            'status': self.status,
            'tech_condition': self.tech_condition,
            'calibration_date': self.calibration_date.isoformat() if self.calibration_date else None,
            'metrology_characteristics': self.metrology_characteristics,
            'additional_info': self.additional_info  # Zwracamy additional_info jako string
        }


class CalibrationResult(Base):
    __tablename__ = 'calibration_results'
    id = Column(Integer, primary_key=True, autoincrement=True)
    tool_id = Column(Text)
    calibration_date = Column(Date)
    next_calibration_date = Column(Date)
    calibrated_by_nickname = Column(Text)
    descriptive_characteristic_result = Column(Text)
    tech_condition_result = Column(Text)
    measured_values_json = Column(Text)  # Przechowuje wyniki pomiarów jako JSON string

    def to_dict(self):
        # Parsowanie measured_values_json, jeśli istnieje
        parsed_measured_values = []
        if self.measured_values_json:
            try:
                parsed_measured_values = json.loads(self.measured_values_json)
            except json.JSONDecodeError:
                print(f"Błąd parsowania JSON w measured_values_json dla calibration_result ID: {self.id}")

        return {
            'id': self.id,
            'tool_id': self.tool_id,
            'calibration_date': self.calibration_date.isoformat() if self.calibration_date else None,
            'next_calibration_date': self.next_calibration_date.isoformat() if self.next_calibration_date else None,
            'calibrated_by_nickname': self.calibrated_by_nickname,
            'descriptive_characteristic_result': self.descriptive_characteristic_result,
            'tech_condition_result': self.tech_condition_result,
            'measured_values': parsed_measured_values  # Zwracamy sparsowane dane
        }

