"""Create a searchable concordance of exact excerpts and editorial selections."""
import json
import re
from pathlib import Path

CONTENT = Path(__file__).resolve().parents[1] / 'content'
SELECTIONS = [
 ('white-nights', 'Была чудная ночь, такая ночь, которая разве только и может быть тогда, когда мы молоды, любезный читатель.', 'Мечтатель', 'Петербург', 'Так рассказчик начинает воспоминания о прогулке по Петербургу.'),
 ('white-nights', 'целая минута блаженства', 'Мечтатель', 'Любовь', 'Рассказчик возвращается к общему смыслу четырёх встреч.'),
 ('underground', 'Я злой человек.', 'Подпольный человек', 'Самооправдание', 'Начало монолога обращено к воображаемому слушателю.'),
 ('underground', 'дважды два четыре', 'Подпольный человек', 'Свобода', 'Арифметический образ становится частью спора о предсказуемости человеческого решения.'),
 ('crime', 'бедность не порок', 'Семён Мармеладов', 'Достоинство', 'В трактире Мармеладов различает бедность и нищету, обращаясь к незнакомому студенту.'),
 ('crime', 'Повинуйся, дрожащая тварь, и — не желай', 'Раскольников', 'Вина', 'В собственном рассуждении Раскольников доводит мысль о подчинении до резкой формулы.'),
 ('idiot', 'мир спасет красота', 'Ипполит Терентьев', 'Красота', 'Ипполит обращается к Мышкину и проверяет мысль, которую услышал в пересказе.'),
 ('karamazov', 'я только билет ему почтительнейше возвращаю', 'Иван Карамазов', 'Проблема зла', 'В книге пятой Иван отказывается от будущей гармонии, если её условием было страдание ребёнка.'),
 ('karamazov', 'Опытом деятельной любви.', 'Старец Зосима', 'Любовь', 'Старец беседует с госпожой Хохлаковой о практике заботы и уверенности в вере.'),
 ('karamazov', 'самому себе не лгите.', 'Старец Зосима', 'Совесть', 'Зосима говорит с Фёдором Павловичем о том, как привычная ложь разрушает способность отличать правду.'),
 ('dream', 'Я смешной человек.', 'Рассказчик', 'Смысл жизни', 'Первое предложение задаёт позицию человека, которому есть что сообщить людям, считающим его чудаком.'),
 ('dream', 'люби других как себя', 'Рассказчик', 'Ответственность', 'В конце рассказа сон становится поводом сформулировать обязанность по отношению к другим.'),
 ('poor-folk', 'Зачем я не птица, не хищная птица!', 'Макар Девушкин', 'Достоинство', 'В первом письме Макар рассказывает Варваре о своей комнате, утре и придуманном знаке у окна.'),
]
editions = {file.stem: json.loads(file.read_text()) for file in sorted((CONTENT / 'editions').glob('*.json'))}
quotes = []
seen = set()
def record(work, chapter, paragraph, excerpt, topic, context, speaker='', featured=False):
    if excerpt.casefold() in seen or not re.fullmatch(r'p[0-9]+', paragraph['id']):
        return
    if excerpt not in paragraph['text']:
        raise ValueError('Quotation differs from the text')
    seen.add(excerpt.casefold())
    source = editions[work][chapter]['source'] + '#' + paragraph['id']
    quotes.append(dict(id=f'quote-{len(quotes)+1:03}', work=work, chapter=chapter+1, paragraph=paragraph['id'],
                       text=excerpt, speaker=speaker, topic=topic, context=context, source=source, featured=featured))

for work, needle, speaker, topic, context in SELECTIONS:
    matches = [(index, paragraph, match) for index, chapter in enumerate(editions[work])
               for paragraph in chapter['paragraphs'] if (match := re.search(re.escape(needle), paragraph['text'], re.I))]
    if matches:
        index, paragraph, match = matches[0]
        # Prevent ambiguous attributions when the same words recur in a different voice.
        if work == 'karamazov' and needle == 'Опытом деятельной любви.':
            matches = [m for m in matches if m[0] < 12]
            if not matches:
                continue
            index, paragraph, match = matches[0]
        record(work,index,paragraph,match[0],topic,context,speaker,True)
    else:
        print('Editorial selection needs confirmation:', work, needle)

# Sampling targets the beginnings of chapters and labels excerpts as a concordance.
# No speaker is guessed for a passage outside the editorial selection.
for round_number in range(30):
    for work, chapters in editions.items():
        if len(quotes) >= 200:
            break
        index = (round_number * 11) % len(chapters)
        chapter = chapters[index]
        for paragraph in chapter['paragraphs'][round_number % 4:8 + round_number % 4]:
            text = paragraph['text']
            if text.startswith(('—','«','…','*')):
                continue
            first = re.match(r'^.{58,235}?[.!?](?= |$)',text)
            if not first:
                continue
            size = len(quotes)
            record(work,index,paragraph,first[0],'Текст произведения',
                   f'Фрагмент из начала раздела «{chapter["title"] or "Эпиграф"}». Ссылка ведёт к абзацу в цифровом издании.')
            if len(quotes) > size:
                break

(CONTENT / 'quotes.json').write_text(json.dumps(quotes, ensure_ascii=False, indent=2)+'\n')
print(f'{len(quotes)} excerpts, {sum(q["featured"] for q in quotes)} with editorial context')
