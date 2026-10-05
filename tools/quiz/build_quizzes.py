import json
from pathlib import Path

BASE = (Path(__file__).resolve().parents[2] / 'quiz' / 'question-banks').as_posix()

# --- BONUS QUESTIONS (adapted for Prague) ---
bonus_day1 = {
    "type": "single-choice",
    "question": "BONUS: After surviving Day 1 of training, what is the best way to recover in Prague?",
    "options": [
        "Walk across Charles Bridge while mentally reviewing PanelLoaders",
        "Order a Trdelnik and pretend it is a ScrollView wrapping around a cylinder",
        "Visit a beer garden and debate YAML vs XML with colleagues",
        "All of the above (optimal knowledge retention strategy)",
        "Skip recovery, open the IDE and keep practicing"
    ],
    "answer": 3,
    "explanation": "All of the above! Prague offers the perfect balance of culture, food, and engineering debates. Enjoy the city and recharge for Day 2!",
    "bonus": True
}

bonus_day2 = {
    "type": "single-choice",
    "question": "BONUS: What is the most important thing to remember during this training in Prague?",
    "options": [
        "Coffee (and Czech beer) breaks are mandatory for optimal learning",
        "Dynamic Links solve everything",
        "Always blame the PLC when something does not work",
        "The instructor is always right (especially when he is not)",
        "There are no stupid questions (only stupid answers)"
    ],
    "answer": 0,
    "explanation": "Remember: a well-caffeinated (and well-hydrated) engineer is a productive engineer! Prague has excellent coffee AND beer. Take breaks during intense training sessions. Na zdravi!",
    "bonus": True
}

bonus_day3 = {
    "type": "single-choice",
    "question": "BONUS: You have mastered Day 3! What is the best way to celebrate in Prague after completing NetLogic, REST, OPC-UA, and MQTT training?",
    "options": [
        "Write more NetLogic code immediately",
        "Drink Czech beer at a local hospoda and debug nothing for 24 hours",
        "Walk to the Old Town Square while your async Tasks execute in your dreams",
        "Visit Zizkov TV Tower and forget what a PeriodicTask is",
        "All of the above (work-life balance achieved!)"
    ],
    "answer": 4,
    "explanation": "Congratulations! You have conquered Day 3 advanced topics! Time to enjoy Prague and let your brain rest before Day 4! Na zdravi!",
    "bonus": True
}

bonus_day4 = {
    "type": "single-choice",
    "question": "BONUS: You completed the entire 4-day FT Optix training! What is your graduation ceremony in Prague?",
    "options": [
        "Deploy a recipe to a PLC from the top of Prague Castle",
        "Name your first Optix project after a Czech beer brand",
        "Add the trainer on LinkedIn and send memes about YAML indentation",
        "Return home and immediately refactor every project you ever built",
        "All of the above (you are now an Optix master!)"
    ],
    "answer": 4,
    "explanation": "You did it! 4 days of intensive training completed. You are now equipped to build amazing HMI applications. Go forth and create! Dekuji a na shledanou!",
    "bonus": True
}

# --- DAY 1: keep 10 + add bonus ---
d1 = json.load(open(f'{BASE}/day1.json', 'r', encoding='utf-8'))
d1['questions'] = d1['questions'][:10]
d1['questions'].append(bonus_day1)
with open(f'{BASE}/day1.json', 'w', encoding='utf-8') as f:
    json.dump(d1, f, indent=2, ensure_ascii=False)
print(f"Day 1: {len(d1['questions'])} questions (10 + 1 bonus)")

# --- DAY 2: keep first 20 non-bonus + add bonus ---
d2 = json.load(open(f'{BASE}/day2.json', 'r', encoding='utf-8'))
regular = [q for q in d2['questions'] if 'BONUS' not in q['question']]
d2['questions'] = regular[:20]
d2['questions'].append(bonus_day2)
with open(f'{BASE}/day2.json', 'w', encoding='utf-8') as f:
    json.dump(d2, f, indent=2, ensure_ascii=False)
print(f"Day 2: {len(d2['questions'])} questions (20 + 1 bonus)")

# --- DAY 3: keep first 20 non-bonus/non-joke + add bonus ---
d3 = json.load(open(f'{BASE}/day3.json', 'r', encoding='utf-8'))
regular = [q for q in d3['questions'] if 'BONUS' not in q['question'] and 'Colombia' not in q['question'] and 'Stack Overflow' not in q['question'] and 'Bogot' not in q['question']]
d3['questions'] = regular[:20]
d3['questions'].append(bonus_day3)
with open(f'{BASE}/day3.json', 'w', encoding='utf-8') as f:
    json.dump(d3, f, indent=2, ensure_ascii=False)
print(f"Day 3: {len(d3['questions'])} questions (20 + 1 bonus)")

# --- DAY 4: keep first 10 + add 10 more + add bonus ---
d4 = json.load(open(f'{BASE}/day4.json', 'r', encoding='utf-8'))
extra_day4 = [
    {
        "type": "single-choice",
        "question": "What is the purpose of the LogicObject.Owner property in a Runtime NetLogic?",
        "options": ["Returns the parent folder of the NetLogic file", "Returns the node that owns the NetLogic instance in the information model", "Returns the current logged-in user", "Returns the main window object"],
        "answer": 1,
        "explanation": "Owner returns the node to which the NetLogic is attached in the information model tree, enabling relative path navigation."
    },
    {
        "type": "multi-choice",
        "question": "Which recipe operations are available in FT Optix? (Select all that apply)",
        "options": ["Store to Device (apply recipe to PLC)", "Load from Device (read current values into recipe)", "Save (store recipe to database)", "Export to CSV", "Compile recipe to binary"],
        "answer": [0, 1, 2, 3],
        "explanation": "FT Optix supports Store to Device, Load from Device, Save to database, and Export to CSV. There is no binary compilation step."
    },
    {
        "type": "single-choice",
        "question": "Which object type represents a recipe schema (the structure of recipe variables)?",
        "options": ["RecipeDefinition", "RecipeSchema", "RecipeType", "RecipeTemplate"],
        "answer": 2,
        "explanation": "RecipeType defines the schema (structure) of a recipe — which variables it contains and their data types."
    },
    {
        "type": "true-false",
        "question": "In FT Optix, alarms can be configured to require acknowledgment before they clear.",
        "answer": True,
        "explanation": "Alarm objects can be configured with AcknowledgeRequired=true, meaning the alarm stays active until explicitly acknowledged by an operator."
    },
    {
        "type": "single-choice",
        "question": "What is the purpose of the FT Optix Update Server?",
        "options": ["To update the IDE to the latest version", "To deploy and update runtime applications on target devices remotely", "To synchronize Git repositories", "To update PLC firmware"],
        "answer": 1,
        "explanation": "The Update Server (also called Transfer Tool) deploys and updates FT Optix runtime applications to target devices over the network."
    },
    {
        "type": "multi-choice",
        "question": "Which user authentication methods are supported in FT Optix? (Select all that apply)",
        "options": ["Internal user database", "Active Directory / LDAP", "SAML / OAuth", "Biometric fingerprint", "Certificate-based login"],
        "answer": [0, 1],
        "explanation": "FT Optix supports internal user databases and Active Directory/LDAP for authentication. SAML/OAuth and biometric are not built-in."
    },
    {
        "type": "single-choice",
        "question": "What happens when you deploy a project to a Linux ARM target?",
        "options": ["The project is cross-compiled in the IDE and transferred as a binary package", "The YAML files are transferred and interpreted by the Linux runtime", "Only NetLogic DLLs are transferred", "The project must be rewritten in Python"],
        "answer": 0,
        "explanation": "The IDE compiles the project for the target architecture and transfers the deployment package, which the runtime then executes."
    },
    {
        "type": "true-false",
        "question": "FT Optix supports running multiple runtime instances on the same device with different projects.",
        "answer": True,
        "explanation": "Multiple runtime instances can coexist on the same device, each running a different project on different ports."
    },
    {
        "type": "single-choice",
        "question": "What is the role of the Audit Trail in FT Optix?",
        "options": ["Logging system errors only", "Recording all user actions and variable changes for compliance (21 CFR Part 11)", "Tracking network traffic", "Monitoring PLC cycle times"],
        "answer": 1,
        "explanation": "Audit Trail records user interactions and variable value changes, essential for 21 CFR Part 11 compliance in regulated industries."
    },
    {
        "type": "single-choice",
        "question": "Which licensing model does FT Optix use?",
        "options": ["Perpetual license per device", "Token-based subscription (entitlements)", "Free open-source", "Per-user annual license"],
        "answer": 1,
        "explanation": "FT Optix uses a token-based licensing model where features consume tokens from an entitlement pool managed via FactoryTalk Hub."
    }
]
regular4 = [q for q in d4['questions'] if 'BONUS' not in q.get('question', '')]
regular4 = regular4[:10] + extra_day4
d4['questions'] = regular4[:20]
d4['questions'].append(bonus_day4)
with open(f'{BASE}/day4.json', 'w', encoding='utf-8') as f:
    json.dump(d4, f, indent=2, ensure_ascii=False)
print(f"Day 4: {len(d4['questions'])} questions (20 + 1 bonus)")
