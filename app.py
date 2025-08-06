
from flask import json
from flask import Flask, jsonify, request, render_template
from flask_cors import CORS
from datetime import datetime  # Zaimportuj datetime do obsługi dat
from models import Worker, Location, Instruction, MetrologyCharacteristic, User, Tool, CalibrationResult
from workers_db import get_worker, save_worker, delete_worker, update_worker
from locations_db import get_location, save_location, update_location, delete_location
from instructions_db import get_instructions
from metrology_db import get_instruction_metrology
from users_db import get_users, save_user, update_user, delete_user
from tools_db import get_tools, save_tool, delete_tool, update_tool  # Import funkcji dla narzędzi
from config import workers_engine, locations_engine, instructions_engine, users_engine, tools_engine  # Dodaj tools_engine
from models import Base
from sqlalchemy.orm import sessionmaker, joinedload

# Sesje dla baz danych
WorkersSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=workers_engine)
LocationsSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=locations_engine)
InstructionsSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=instructions_engine)
UsersSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=users_engine)
ToolsSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=tools_engine)  # Sesja dla narzędzi

# Globalne listy (będą zastąpione zapytaniami do bazy, ale na razie zostawiam dla spójności istniejącego kodu)
workers = []
locations = []
instructions = []
users = []
tools = [] # Nowa lista dla narzędzi

def worker_get_from_database():
    global workers
    try:
        with WorkersSessionLocal() as session:
            workers = get_worker(session)
    except Exception as e:
        print("Błąd ładowania pracowników:", e)
        workers = []

def location_get_from_database():
    global locations
    try:
        with LocationsSessionLocal() as session:
            locations = get_location(session)
    except Exception as e:
        print("Błąd ładowania lokalizacji:", e)
        locations = []

def instruction_get_from_database():
    global instructions
    try:
        with InstructionsSessionLocal() as session:
            instructions = get_instructions(session)
    except Exception as e:
        print("Błąd ładowania instrukcji:", e)
        instructions = []

def users_get_from_database():
    global users
    try:
        with UsersSessionLocal() as session:
            users = get_users(session)
    except Exception as e:
        print("Błąd ładowania użytkowników:", e)
        users = []

def tools_get_from_database():
    global tools
    try:
        with ToolsSessionLocal() as session:
            tools = get_tools(session)
    except Exception as e:
        print("Błąd ładowania narzędzi:", e)
        tools = []

app = Flask(__name__)
app.secret_key = 'supersecretkey'
CORS(app)

# ========================
#       ROUTES
# ========================

@app.route('/')
def home():
    return render_template('workers-view.html')

@app.route('/workers-view/')
def workers_view():
    return render_template('workers-view.html')

@app.route('/workers-add/')
def add_worker():
    return render_template('workers-add.html')

@app.route('/location-view/')
def location_view():
    return render_template('location-view.html')

@app.route('/location-add/')
def location_add():
    return render_template('location-add.html')

@app.route('/site-view/')
def site_view():
    return render_template('Strona.html')

@app.route('/instruction-add/')
def instruction_add():
    return render_template('instruction-add.html')

@app.route('/instruction-view/')
def instruction_view():
    return render_template('instruction-view.html')

@app.route('/tool-add/')
def tool_add():
    return render_template('tool-add.html')

@app.route('/users-view/')
def users_view():
    return render_template('users-view.html')

@app.route('/users-add/')
def add_user():
    return render_template('users-add.html')

@app.route('/tools-view/')
def tools_view():
    return render_template('tools-view.html') # Dodaj widok narzędzi, jeśli potrzebujesz

# ========================
#     WORKER ENDPOINTS
# ========================

def worker_not_found():
    return jsonify({'error': 'Pracownik nie został znaleziony'}), 404

def find_worker_by_id(worker_id):
    return next((worker for worker in workers if worker.worker_id == worker_id), None)

@app.route('/workers/', methods=['GET'])
def get_workers():
    return jsonify([worker.to_dict() for worker in workers])

@app.route('/workers/<int:worker_id>/', methods=['GET'])
def single_worker(worker_id):
    worker = find_worker_by_id(worker_id)
    if worker is None:
        return worker_not_found()
    return jsonify(worker.to_dict())

@app.route('/workers/<int:worker_id>/', methods=['PUT'])
def update_worker_data(worker_id):
    data = request.json
    worker = find_worker_by_id(worker_id)
    if worker is None:
        return worker_not_found()
    worker.name = data['name']
    worker.surname = data['surname']
    worker.nickname = data['nickname']
    worker.email = data['email']
    worker.workers_position = data['workers_position']
    worker.location = data['location']
    try:
        with WorkersSessionLocal() as session:
            update_worker(session, worker)
        worker_get_from_database()
        return jsonify(worker.to_dict())
    except Exception as e:
        return jsonify({'error': f'Nie udało się zaktualizować pracownika: {e}'}), 500

@app.route('/workers/<int:worker_id>/', methods=['DELETE'])
def delete_worker_data(worker_id):
    worker = find_worker_by_id(worker_id)
    if worker is None:
        return worker_not_found()
    try:
        with WorkersSessionLocal() as session:
            delete_worker(session, worker)
        worker_get_from_database()
        return '', 204
    except Exception as e:
        return jsonify({'error': f'Nie udało się usunąć pracownika: {e}'}), 500

@app.route('/submit/', methods=['POST'])
def handle_submit():
    data = request.json
    required_fields = {'name', 'surname', 'nickname', 'email', 'workers_position', 'location'}
    if not required_fields.issubset(data):
        return jsonify({'error': 'Brak wymaganych pól: ' + ', '.join(required_fields - data.keys())}), 400
    try:
        worker = Worker(
            name=data['name'],
            surname=data['surname'],
            nickname=data['nickname'],
            email=data['email'],
            workers_position=data['workers_position'],
            location=data['location']
        )
        with WorkersSessionLocal() as session:
            save_worker(session, worker)
            worker_dict = worker.to_dict()
        worker_get_from_database()
        return jsonify(worker_dict), 201
    except Exception as e:
        return jsonify({'error': 'Wystąpił błąd podczas dodawania pracownika'}), 500

# ========================
#     LOCATION ENDPOINTS
# ========================
@app.route('/location/', methods=['GET'])
def get_location_view():
    return jsonify([location.to_dict() for location in locations])

def location_not_found():
    return jsonify({'error': 'Lokalizacja nie została znaleziona'}), 404

def find_location_by_id(location_id):
    return next((location for location in locations if location.location_id == location_id), None)

@app.route('/location/<int:location_id>/', methods=['GET'])
def single_location(location_id):
    location = find_location_by_id(location_id)
    if location is None:
        return location_not_found()
    return jsonify(location.to_dict())

@app.route('/location/<int:location_id>/', methods=['PUT'])
def update_location_data(location_id):
    data = request.json
    location = find_location_by_id(location_id)
    if location is None:
        return location_not_found()
    location.city = data['city']
    location.country = data['country']
    location.postal_code = data['postal_code']
    location.department = data['department']
    location.location_name = data['location_name']
    try:
        with LocationsSessionLocal() as session:
            update_location(session, location)
        location_get_from_database()
        return jsonify(location.to_dict())
    except Exception as e:
        return jsonify({'error': f'Nie udało się zaktualizować lokalizacji: {e}'}), 500

@app.route('/location/<int:location_id>/', methods=['DELETE'])
def delete_location_data(location_id):
    location = find_location_by_id(location_id)
    if location is None:
        return location_not_found()
    try:
        with LocationsSessionLocal() as session:
            delete_location(session, location)
        location_get_from_database()
        return '', 204
    except Exception as e:
        return jsonify({'error': f'Nie udało się usunąć lokalizacji: {e}'}), 500

@app.route('/submit-location/', methods=['POST'])
def handle_submit_location():
    data = request.json
    required_fields = {'city', 'country', 'postal_code', 'department', 'location_name'}
    if not required_fields.issubset(data):
        return jsonify({'error': 'Brak wymaganych pól: ' + ', '.join(required_fields - data.keys())}), 400
    try:
        location = Location(
            city=data['city'],
            country=data['country'],
            postal_code=data['postal_code'],
            department=data['department'],
            location_name=data['location_name']
        )
        with LocationsSessionLocal() as session:
            save_location(session, location)
            location_dict = location.to_dict()
        location_get_from_database()
        return jsonify(location_dict), 201
    except Exception as e:
        return jsonify({'error': 'Nie udało się dodać lokalizacji'}), 500


# ========================
#       USER ENDPOINTS
# ========================

def user_not_found():
    return jsonify({'error': 'Użytkownik nie został znaleziony'}), 404

def find_user_by_id(user_id):
    return next((user for user in users if user.user_id == user_id), None)

@app.route('/users/', methods=['GET'])
def get_all_users():
    return jsonify([user.to_dict() for user in users])

@app.route('/users/<int:user_id>/', methods=['GET'])
def get_single_user(user_id):
    user = find_user_by_id(user_id)
    if user is None:
        return user_not_found()
    return jsonify(user.to_dict())

@app.route('/users/<int:user_id>/', methods=['PUT'])
def update_user_data(user_id):
    data = request.json
    user = find_user_by_id(user_id)
    if user is None:
        return user_not_found()
    user.name = data['name']
    user.surname = data['surname']
    user.nickname = data['nickname']
    user.email = data['email']
    user.users_position = data['users_position']
    user.location = data['location']
    try:
        with UsersSessionLocal() as session:
            update_user(session, user)
        users_get_from_database()
        return jsonify(user.to_dict())
    except Exception as e:
        return jsonify({'error': f'Nie udało się zaktualizować użytkownika: {e}'}), 500

@app.route('/users/<int:user_id>/', methods=['DELETE'])
def delete_user_data(user_id):
    user = find_user_by_id(user_id)
    if user is None:
        return user_not_found()
    try:
        with UsersSessionLocal() as session:
            delete_user(session, user)
        users_get_from_database()
        return '', 204
    except Exception as e:
        return jsonify({'error': f'Nie udało się usunąć użytkownika: {e}'}), 500

@app.route('/submit-user/', methods=['POST'])
def handle_submit_user():
    data = request.json
    required_fields = {'name', 'surname', 'nickname', 'email', 'users_position', 'location'}
    if not required_fields.issubset(data):
        return jsonify({'error': 'Brak wymaganych pól: ' + ', '.join(required_fields - data.keys())}), 400
    try:
        user = User(
            name=data['name'],
            surname=data['surname'],
            nickname=data['nickname'],
            email=data['email'],
            users_position=data['users_position'],
            location=data['location']
        )
        with UsersSessionLocal() as session:
            save_user(session, user)
            user_dict = user.to_dict()
        users_get_from_database()
        return jsonify(user_dict), 201
    except Exception as e:
        return jsonify({'error': f'Wystąpił błąd podczas dodawania użytkownika: {e}'}), 500

# ========================
#    INSTRUCTION ENDPOINTS
# ========================

@app.route('/submit-instruction/', methods=['POST'])
def handle_submit_instruction():
    data = request.json
    required_fields = {'instruction_name', 'author', 'edition_number', 'date_added'}
    missing_fields = required_fields - data.keys()
    if missing_fields:
        return jsonify({'error': 'Brak wymaganych pól: ' + ', '.join(missing_fields)}), 400

    try:
        instruction = Instruction(
            instruction_name=data['instruction_name'],
            author=data.get('author', ''),
            edition_number=data.get('edition_number', ''),
            date_added=data.get('date_added', ''),
            requirements=data.get('requirements', ''),
            procedure_description=data.get('procedure_description', ''),
            descriptive_characteristic=data.get('descriptive_characteristic', ''),
            compliance_status=data.get('compliance_status', '')
        )

        with InstructionsSessionLocal() as session:
            session.add(instruction)
            session.flush()  # potrzebne do uzyskania instruction.id

            characteristics_data = data.get('metrology_characteristics', [])
            for char_data in characteristics_data:
                if not all(k in char_data for k in ('name', 'standard_value', 'tol_minus', 'tol_plus', 'unit')):
                    return jsonify({'error': 'Niepełna charakterystyka metrologiczna'}), 400

                # Ustal wartości min i max
                try:
                    standard = float(char_data['standard_value'])
                    tol_minus = float(char_data['tol_minus'])
                    tol_plus = float(char_data['tol_plus'])
                    min_val = standard - tol_minus
                    max_val = standard + tol_plus
                except (ValueError, TypeError):
                    return jsonify({'error': 'Nieprawidłowe dane liczbowe w charakterystyce'}), 400

                characteristic = MetrologyCharacteristic(
                    instruction_id=instruction.id,
                    name=char_data['name'],
                    standard_value=char_data['standard_value'],
                    tol_minus=char_data['tol_minus'],
                    tol_plus=char_data['tol_plus'],
                    unit=char_data['unit'],
                    min_value=min_val,
                    max_value=max_val
                )
                session.add(characteristic)

            session.commit()
            instruction_dict = instruction.to_dict()

        instruction_get_from_database()
        return jsonify(instruction_dict), 201

    except Exception as e:
        print(f"Błąd podczas dodawania instrukcji: {e}")
        return jsonify({'error': f'Nie udało się dodać instrukcji: {e}'}), 500


@app.route('/instructions/', methods=['GET'])
def get_all_instructions():
    try:
        with InstructionsSessionLocal() as session:
            instructions_query = session.query(Instruction).options(joinedload(Instruction.metrology_characteristics)).all()
            return jsonify([instruction.to_dict() for instruction in instructions_query])
    except Exception as e:
        return jsonify({'error': f'Błąd pobierania instrukcji: {e}'}), 500

@app.route('/instructions/<int:instruction_id>/characteristics/', methods=['GET'])
def get_characteristics_for_instruction(instruction_id):
    try:
        with InstructionsSessionLocal() as session:
            instruction = session.query(Instruction).filter_by(id=instruction_id).first()
            if not instruction:
                return jsonify({'error': 'Instrukcja nie została znaleziona'}), 404

            characteristics = get_instruction_metrology(session, instruction_id)
            return jsonify({
                'metrology': [char.to_dict() for char in characteristics],
                'descriptive_characteristic': instruction.descriptive_characteristic,
                'compliance_status': instruction.compliance_status
            })
    except Exception as e:
        return jsonify({'error': f'Błąd pobierania danych instrukcji: {e}'}), 500

@app.route('/instructions/<int:instruction_id>/', methods=['PUT'])
def update_instruction(instruction_id):
    data = request.json
    try:
        with InstructionsSessionLocal() as session:
            instruction = session.query(Instruction).filter_by(id=instruction_id).first()
            if not instruction:
                return jsonify({'error': 'Instrukcja nie została znaleziona'}), 404

            instruction.instruction_name = data.get('instruction_name', instruction.instruction_name)
            instruction.author = data.get('author', instruction.author)
            instruction.edition_number = data.get('edition_number', instruction.edition_number)
            instruction.date_added = data.get('date_added', instruction.date_added)
            instruction.requirements = data.get('requirements', instruction.requirements)
            instruction.procedure_description = data.get('procedure_description', instruction.procedure_description)
            instruction.descriptive_characteristic = data.get('descriptive_characteristic', instruction.descriptive_characteristic)
            instruction.compliance_status = data.get('compliance_status', instruction.compliance_status)

            session.query(MetrologyCharacteristic).filter_by(instruction_id=instruction_id).delete()

            for char_data in data.get('metrology_characteristics', []):
                try:
                    standard = float(char_data['standard_value'])
                    tol_minus = float(char_data['tol_minus'])
                    tol_plus = float(char_data['tol_plus'])
                    min_val = standard - tol_minus
                    max_val = standard + tol_plus
                except (ValueError, TypeError):
                    return jsonify({'error': 'Nieprawidłowe dane liczbowe w charakterystyce'}), 400

                new_char = MetrologyCharacteristic(
                    instruction_id=instruction_id,
                    name=char_data['name'],
                    standard_value=char_data['standard_value'],
                    tol_minus=char_data['tol_minus'],
                    tol_plus=char_data['tol_plus'],
                    unit=char_data['unit'],
                    min_value=min_val,
                    max_value=max_val
                )
                session.add(new_char)

            session.commit()
            return jsonify(instruction.to_dict()), 200
    except Exception as e:
        return jsonify({'error': f'Nie udało się zaktualizować instrukcji: {e}'}), 500


@app.route('/instructions/<int:instruction_id>/', methods=['DELETE'])
def delete_instruction(instruction_id):
    try:
        with InstructionsSessionLocal() as session:
            instruction = session.query(Instruction).filter_by(id=instruction_id).first()
            if not instruction:
                return jsonify({'error': 'Instrukcja nie została znaleziona'}), 404

            # Usunięcie powiązanych metrologicznych charakterystyk
            session.query(MetrologyCharacteristic).filter_by(instruction_id=instruction_id).delete()

            # Usunięcie instrukcji
            session.delete(instruction)
            session.commit()
            instruction_get_from_database()
            return '', 204
    except Exception as e:
        return jsonify({'error': f'Nie udało się usunąć instrukcji: {e}'}), 500



# ========================
#       TOOL ENDPOINTS
# ========================

@app.route('/tools/', methods=['GET'])
def get_all_tools():
    """Pobiera wszystkie narzędzia."""
    try:
        with ToolsSessionLocal() as session:
            tools = get_tools(session)
        return jsonify([tool.to_dict() for tool in tools])
    except Exception as e:
        return jsonify({'error': f'Błąd pobierania narzędzi: {e}'}), 500

@app.route('/submit-tool/', methods=['POST'])
def handle_submit_tool():
    """Obsługuje wysłanie formularza dodawania narzędzia."""
    data = request.json
    required_fields = {
        'tool_id', 'serial_number', 'tool_type', 'instruction_name',
        'manufacturer', 'model', 'location_name', 'user_nickname',
        'entered_by_nickname', 'interval', 'status', 'tech_condition',
        'metrologyCharacteristicsList',
        'descriptiveCharacteristic',
        'complianceStatus'
    }
    if not required_fields.issubset(data):
        return jsonify({'error': 'Brak wymaganych pól: ' + ', '.join(required_fields - data.keys())}), 400

    try:
        # Przetwarzanie daty kalibracji
        calibration_date_str = data.get('calibration_date')
        calibration_date = None
        if calibration_date_str and calibration_date_str != "":
            try:
                calibration_date = datetime.strptime(calibration_date_str, '%Y-%m-%d').date()
            except ValueError:
                return jsonify({'error': 'Nieprawidłowy format daty kalibracji. Oczekiwano YYYY-MM-DD.'}), 400

        # Przetwarzanie charakterystyk metrologicznych
        metrology_data = data.get('metrologyCharacteristicsList', [])
        metrology_json = json.dumps(metrology_data)

        # Łączenie dodatkowych informacji
        additional_info_parts = [
            f"Charakterystyka opisowa: {data.get('descriptiveCharacteristic', '')}",
            f"Stan techniczny (opisowy): {data.get('complianceStatus', '')}"
        ]
        additional_info_text = "\n".join(part for part in additional_info_parts if part)

        tool = Tool(
            tool_id=data['tool_id'],
            serial_number=data['serial_number'],
            tool_type=data['tool_type'],
            instruction_name=data['instruction_name'],
            manufacturer=data['manufacturer'],
            model=data['model'],
            location_name=data['location_name'],
            user_nickname=data['user_nickname'],
            entered_by_nickname=data['entered_by_nickname'],
            extra_info=data.get('extra_info'),
            interval=int(data['interval']),
            status=data['status'],
            tech_condition=data['tech_condition'],
            metrology_characteristics=metrology_json,
            additional_info=additional_info_text,
            calibration_date=calibration_date  # Zapisz datę kalibracji (może być None)
        )
        with ToolsSessionLocal() as session:
            save_tool(session, tool)
            tool_dict = tool.to_dict()
        tools_get_from_database()  # Aktualizuj listę narzędzi
        return jsonify({'message': 'Narzędzie zostało dodane pomyślnie.', 'tool': tool_dict}), 201
    except Exception as e:
        print(f"Błąd podczas dodawania narzędzia: {e}")
        return jsonify({'error': f'Wystąpił błąd podczas dodawania narzędzia: {e}'}), 500

@app.route('/tools/<string:tool_id>/', methods=['GET'])
def get_single_tool(tool_id):
    """Pobiera konkretne narzędzie po jego ID wraz z historią kalibracji."""
    try:
        with ToolsSessionLocal() as session:
            # Używamy joinedload, aby załadować CalibrationResult razem z Tool
            # W CalibrationResult musi być zdefiniowana relacja do Tool, jeśli nie jest
            # Jeśli masz relację w models.py (np. Tool.calibration_results = relationship("CalibrationResult", backref="tool_obj"))
            # to możesz użyć joinedload('calibration_results')
            tool = session.query(Tool).filter_by(tool_id=tool_id).first()

            if tool:
                # Pobierz wszystkie wyniki kalibracji dla tego narzędzia, posortowane malejąco po dacie
                calibration_history = session.query(CalibrationResult)\
                                        .filter_by(tool_id=tool_id)\
                                        .order_by(CalibrationResult.calibration_date.desc())\
                                        .all()

                tool_dict = tool.to_dict()
                # Dodaj historię kalibracji do słownika narzędzia
                tool_dict['calibration_history'] = [result.to_dict() for result in calibration_history]

                return jsonify(tool_dict)
            else:
                return jsonify({'error': 'Narzędzie nie zostało znalezione'}), 404
    except Exception as e:
        print(f"Błąd pobierania narzędzia z historią kalibracji: {e}")
        return jsonify({'error': f'Błąd pobierania narzędzia: {e}'}), 500

@app.route('/tools/<string:tool_id>/', methods=['PUT'])
def update_tool_data(tool_id):
    """Aktualizuje dane istniejącego narzędzia."""
    data = request.json
    try:
        with ToolsSessionLocal() as session:
            tool = session.query(Tool).filter_by(tool_id=tool_id).first()
            if not tool:
                return jsonify({'error': 'Narzędzie nie zostało znalezione'}), 404

            tool.serial_number = data.get('serial_number', tool.serial_number)
            tool.tool_type = data.get('tool_type', tool.tool_type)
            tool.instruction_name = data.get('instruction_name', tool.instruction_name)
            tool.manufacturer = data.get('manufacturer', tool.manufacturer)
            tool.model = data.get('model', tool.model)
            tool.location_name = data.get('location_name', tool.location_name)
            tool.user_nickname = data.get('user_nickname', tool.user_nickname)
            tool.entered_by_nickname = data.get('entered_by_nickname', tool.entered_by_nickname)
            tool.extra_info = data.get('extra_info', tool.extra_info)
            tool.interval = data.get('interval', tool.interval)
            tool.status = data.get('status', tool.status)
            tool.tech_condition = data.get('tech_condition', tool.tech_condition)

            update_tool(session, tool)
            tools_get_from_database()
            return jsonify({'message': 'Dane narzędzia zostały zaktualizowane.', 'tool': tool.to_dict()}), 200
    except Exception as e:
        return jsonify({'error': f'Nie udało się zaktualizować narzędzia: {e}'}), 500

@app.route('/tools/<string:tool_id>/', methods=['DELETE'])
def delete_tool_data(tool_id):
    """Usuwa narzędzie z bazy danych."""
    try:
        with ToolsSessionLocal() as session:
            tool = session.query(Tool).filter_by(tool_id=tool_id).first()
            if not tool:
                return jsonify({'error': 'Narzędzie nie zostało znalezione'}), 404

            delete_tool(session, tool)
            tools_get_from_database()
            return '', 204
    except Exception as e:
        return jsonify({'error': f'Nie udało się usunąć narzędzia: {e}'}), 500

# Przykładowy endpoint na serwerze (Flask)
@app.route('/submit-calibration/', methods=['POST'])
def submit_calibration():
    data = request.json
    tool_id = data.get('tool_id')
    calibration_date_str = data.get('calibration_date')
    next_calibration_date_str = data.get('next_calibration_date')
    calibrated_by_nickname = data.get('calibrated_by_nickname') # Możesz dodać pole, kto kalibruje
    descriptive_char_result = data.get('descriptiveCharacteristicResult')
    tech_condition_result = data.get('techConditionResult')
    measured_values = data.get('measuredValues') # To jest lista obiektów

    try:
        calibration_date = datetime.strptime(calibration_date_str, '%Y-%m-%d').date() if calibration_date_str else date.today()
        next_calibration_date = datetime.strptime(next_calibration_date_str, '%Y-%m-%d').date() if next_calibration_date_str else None

        new_calibration_result = CalibrationResult(
            tool_id=tool_id,
            calibration_date=calibration_date,
            next_calibration_date=next_calibration_date,
            calibrated_by_nickname=calibrated_by_nickname,
            descriptive_characteristic_result=descriptive_char_result,
            tech_condition_result=tech_condition_result,
            measured_values_json=json.dumps(measured_values) # Zapisz jako JSON string
        )

        with ToolsSessionLocal() as session: # Użyj odpowiedniej sesji (może być ta sama co dla Tool)
            session.add(new_calibration_result)
            # Opcjonalnie zaktualizuj calibration_date w tabeli Tool
            tool = session.query(Tool).filter_by(tool_id=tool_id).first()
            if tool:
                tool.calibration_date = calibration_date
            session.commit()
        return jsonify({'message': 'Wyniki kalibracji zapisane pomyślnie!'}), 201
    except Exception as e:
        return jsonify({'error': f'Błąd podczas zapisywania wyników kalibracji: {e}'}), 500

# ========================
#       MAIN
# ========================


if __name__ == "__main__":
    Base.metadata.create_all(workers_engine)
    Base.metadata.create_all(locations_engine)
    Base.metadata.create_all(instructions_engine)
    Base.metadata.create_all(users_engine)
    Base.metadata.create_all(tools_engine)  # Dodaj tworzenie tabeli narzędzi
    with app.app_context():
        worker_get_from_database()
        location_get_from_database()
        instruction_get_from_database()
        users_get_from_database()
        tools_get_from_database()  # Dodaj ładowanie narzędzi
    app.run(debug=True, port=5000)

