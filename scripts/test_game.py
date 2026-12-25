from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess, re, time, os
root=Path(__file__).resolve().parent.parent
p=subprocess.Popen(['python',str(root/'server.py'),'--no-browser','--port','8766'],stdout=subprocess.PIPE,text=True)
try:
 host=p.stdout.readline().strip().split(' ',2)[-1]
 remote='http://127.0.0.1:8766/index.html?remote=1'
 print('HOST:',host.split('#')[0])
 with sync_playwright() as w:
  b=w.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/usr/bin/chromium'),args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
  page=b.new_page(viewport={'width':1280,'height':720})
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(host);page.get_by_role('button',name='Начать игру').wait_for()
  page.screenshot(path=str(root/'home-preview.png'))
  page.get_by_role('button',name='Музыкальная библиотека').click()
  page.get_by_text('Добавить музыку с телефона',exact=True).wait_for()
  token=page.evaluate("async()=>{let k=new URLSearchParams(location.hash.slice(1)).get('host');return (await (await fetch('api/import-info',{headers:{'X-Host-Key':k}})).json()).token}")
  u=b.new_page(viewport={'width':390,'height':844});u.goto('http://127.0.0.1:8766/index.html?upload=1#token='+token)
  u.locator('#uploadFiles').set_input_files(str(root/'web/pd-jingle.wav'))
  u.get_by_text('Отправлено 1 из 1').wait_for()
  page.get_by_text('Получена музыка: pd-jingle').wait_for()
  page.get_by_role('button',name='Готово').click();u.close()
  page.get_by_role('button',name='Начать игру').click();page.locator('#length').select_option('2');page.locator('#voice').uncheck()
  page.get_by_role('button',name='Создать игру').click()
  r1=b.new_page(viewport={'width':390,'height':844});r2=b.new_page(viewport={'width':390,'height':844})
  r1.goto(remote);r2.goto(remote)
  r1.get_by_role('button',name='Снеговики').click();r2.get_by_role('button',name='Морозко').click()
  page.get_by_role('button',name='Начать вопрос').click()
  r1.get_by_role('button',name='ЗНАЮ!').wait_for();r1.wait_for_function("!document.querySelector('.buzzer').disabled")
  r1.get_by_role('button',name='ЗНАЮ!').click()
  page.get_by_role('button',name='Неверно / перехват').wait_for()
  page.get_by_role('button',name='Неверно / перехват').click()
  r2.wait_for_function("!document.querySelector('.buzzer').disabled")
  r2.get_by_role('button',name='ЗНАЮ!').click()
  page.get_by_role('button',name='Верно',exact=True).wait_for();page.get_by_role('button',name='Верно',exact=True).click()
  assert '150' in page.locator('.scoreboard').inner_text() or '100' in page.locator('.scoreboard').inner_text()
  page.screenshot(path=str(root/'game-preview.png'))
  page.get_by_role('button',name='Колесо сюрпризов').click();page.get_by_role('button',name='Крутить').click()
  assert page.locator('#gift').inner_text()!='Что приготовил Дед Мороз?'
  page.get_by_role('button',name='Назад',exact=True).click()
  page.get_by_role('button',name='Следующий вопрос').click()
  page.get_by_role('button',name='Начать вопрос').click();page.get_by_role('button',name='Пауза').click()
  page.reload();page.get_by_role('button',name='Продолжить',exact=True).click();assert page.get_by_role('button',name='Продолжить',exact=True).is_visible()
  page.get_by_role('button',name='Показать ответ').click()
  page.get_by_role('button',name='Следующий вопрос').click()
  for i in range(18):page.get_by_role('button',name='Пропустить').click()
  page.get_by_text('С НОВЫМ ГОДОМ!',exact=True).wait_for()
  assert not errors,errors
  print('PASS: phone import, setup, first buzzer, opponent interception, scoring, wheel, pause/resume, all rounds, finale; JS errors:',errors)
  b.close()
finally:p.terminate();p.wait()
