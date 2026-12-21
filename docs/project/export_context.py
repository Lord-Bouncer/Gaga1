"""Rebuild the single-file ORVELUNE handoff from the canonical Markdown sources."""
from pathlib import Path
import re
from urllib.parse import urljoin

here = Path(__file__).resolve().parent
repo = here.parents[1]
parts = [
    '00_MASTER_GDD.md', 'NEXT.md', 'START_NEXT_AGENT.md', '../qa-3.6/README.md', 'ORVELUNE_PROJECT_CONTEXT.md', '../STATUS.md',
    '../../orvelune/README.md', '../qa-3.4/README.md', '../qa-3.3/README.md',
    '../qa-3.2/README.md', '../INTERFACE-3.3.md', 'ORVELUNE_FINAL_DESIGN_ALL.md',
    'ORVELUNE_Premium_Polish_TZ.md', 'ORVELUNE_LOBBY_V3_1.md',
    '../ORVELUNE_ROULETTE_V3_1.md', 'ORVELUNE_CARDS_UPGRADE_V3_1.md',
    'ORVELUNE_SUMMON_V3_1.md', 'ORVELUNE_BATTLE_V3_1.md', 'ORVELUNE_PROFILE_V3_1.md',
    'ORVELUNE_WEAPONS_V2.md', 'ORVELUNE_GUILDS_V2.md', 'ORVELUNE_PROFILE_MOVE.md', 'ORVELUNE_26_HEROINES_ART_TZ.md', 'ORVELUNE_10_NEW_HEROINES_TZ.md', 'ORVELUNE_EQUIPMENT_CARDS_TZ.md', 'ORVELUNE_LOBBY_QA_TZ.md',
]
intro = """# ORVELUNE · Единый файл для передачи проекта

[Репозиторий](https://github.com/Lord-Bouncer/Gaga1) · [Игра](https://lord-bouncer.github.io/Gaga1/orvelune/) · [Текущая очередь](https://github.com/Lord-Bouncer/Gaga1/blob/main/docs/project/NEXT.md)

При передаче новому агенту достаточно приложить этот файл и описать текущую задачу. Первые пять разделов содержат паспорт 3.8, очередь, проверки, решения и журнал выпусков. Завершают файл художественные ТЗ на 26 и 10 героинь и на карты снаряжения. Для рубашек см. §13.1.1 и ТЗ на снаряжение. Последний раздел посвящён лобби и окнам действий. Затем открыть нужный раздел по имени файла.

Последние уточнения владельца и открытая очередь определяют текущую работу. Более ранние ТЗ и результаты проверок относятся к указанным в них версиям. Отложенные механики описаны для будущего обсуждения. Параметры игры сверять с исходниками. Графика и видео доступны по ссылкам. Сохранения игроков сюда не входят.

## Содержание
"""
def render(name):
    path = (here / name).resolve()
    rel = path.relative_to(repo).as_posix()
    def link(match):
        prefix, dest = match.groups()
        if dest.startswith(('https:', 'http:', '#', 'mailto:')):
            return match.group()
        media = prefix.startswith('!')
        root = 'https://raw.githubusercontent.com/Lord-Bouncer/Gaga1/main/' if media else 'https://github.com/Lord-Bouncer/Gaga1/blob/main/'
        return prefix + urljoin(root + rel, dest) + ')'
    body = re.sub(r'(!?\[[^\]\n]*\]\()([^()\s]+)\)', link, path.read_text().strip())
    return rel, body

sections = [render(name) for name in parts]
toc = '\n'.join(f'{i}. [{rel}](#doc-{i})' for i,(rel,_) in enumerate(sections,1))
content = ''.join(f'\n\n---\n\n<a id="doc-{i}"></a>\n\n**{i} · {rel}**\n\n{body}' for i,(rel,body) in enumerate(sections,1))
(here / 'ORVELUNE_ALL.md').write_text(intro + '\n' + toc + content + '\n')
