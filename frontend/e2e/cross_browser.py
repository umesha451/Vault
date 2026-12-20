"""
Browsers NFR: the main user flows in real Firefox and WebKit (Safari's engine) through
WebDriver, plus axe and a 360 px overflow check in each. Chromium runs the Playwright
scripts in this folder.

  VAULT_E2E_EMAIL=… VAULT_E2E_PASSWORD=… VAULT_BROWSER=firefox|webkit \
    GECKODRIVER=… FIREFOX=… AXE_JS=…/axe.min.js python3 e2e/cross_browser.py

WebKit needs WebKitWebDriver and MiniBrowser (Ubuntu: webkit2gtk-driver) and a display
(xvfb-run). Creates a project named "Cross-browser <browser>" and deletes it at the end.
"""
import os
import sys
import time

from selenium import webdriver
from selenium.common.exceptions import TimeoutException
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support import expected_conditions as ec
from selenium.webdriver.support.ui import WebDriverWait

BASE = os.environ.get("VAULT_E2E_BASE_URL", "http://localhost:3000")
EMAIL = os.environ["VAULT_E2E_EMAIL"]
PASSWORD = os.environ["VAULT_E2E_PASSWORD"]
BROWSER = os.environ.get("VAULT_BROWSER", "firefox")
SHOTS = os.environ.get("VAULT_E2E_SHOTS", "e2e-shots")
PROJECT = "Cross-browser " + BROWSER
TEXT = ("Readers leave slow pages quickly. The page that loads in one second keeps "
        "almost every reader, and it was clearly written by someone who cares.")


def start():
    if BROWSER == "firefox":
        options = webdriver.FirefoxOptions()
        options.add_argument("-headless")
        options.binary_location = os.environ["FIREFOX"]
        service = webdriver.FirefoxService(executable_path=os.environ["GECKODRIVER"])
        driver = webdriver.Firefox(options=options, service=service)
    else:
        options = webdriver.WebKitGTKOptions()
        options.binary_location = os.environ.get(
            "MINIBROWSER", "/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser")
        options.add_argument("--automation")
        driver = webdriver.WebKitGTK(options=options)
    driver.set_window_size(1280, 900)
    return driver


driver = start()
wait = WebDriverWait(driver, 15)
passed = []


def ok(condition, message):
    if not condition:
        driver.save_screenshot(f"{SHOTS}/xb-{BROWSER}-fail.png")
        raise AssertionError("FAIL: " + message)
    passed.append(message)
    print("ok -", message, flush=True)


def xp_text(text, tag="*"):
    return f"//{tag}[normalize-space(.)={quote(text)}]"


def quote(text):
    if "'" not in text:
        return f"'{text}'"
    return "concat('" + text.replace("'", "', \"'\", '") + "')"


def find(xpath):
    return wait.until(ec.visibility_of_element_located((By.XPATH, xpath)))


def click(xpath):
    element = wait.until(ec.element_to_be_clickable((By.XPATH, xpath)))
    driver.execute_script("arguments[0].scrollIntoView({block: 'center'})", element)
    element.click()
    return element


def button(name):
    return f"//button[normalize-space(.)={quote(name)} or @aria-label={quote(name)}]"


def by_label(label):
    return f"//*[@aria-label={quote(label)}]"


def present(xpath, timeout=15):
    try:
        WebDriverWait(driver, timeout).until(ec.visibility_of_element_located((By.XPATH, xpath)))
        return True
    except TimeoutException:
        return False


def run_axe():
    with open(os.environ["AXE_JS"]) as handle:
        driver.execute_script(handle.read())
    result = driver.execute_async_script("""
        const done = arguments[arguments.length - 1];
        axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] })
          .then((r) => done(r.violations.map((v) => v.id + ' x' + v.nodes.length)));
    """)
    return result


try:
    driver.set_script_timeout(30)
    driver.get(BASE + "/sign-in")
    find("//input[@id='sign-in-email']").send_keys(EMAIL)
    find("//input[@id='sign-in-password']").send_keys(PASSWORD)
    click(button("Sign in"))
    find(button("Sign out"))
    ok(True, "signs in")
    ok(run_axe() == [], "axe: no violations in the workspace")

    click(button("New project"))
    name_field = find("//input[@placeholder='Project name']")
    name_field.send_keys(PROJECT + Keys.ENTER)
    find(f"//button[starts-with(normalize-space(.), {quote(PROJECT)})]")
    ok(True, "creates a project")

    click(button("New article"))
    title = find("//textarea[starts-with(@id, 'article-title-')]")
    title.send_keys("Why slow pages lose readers")
    body = find(by_label("Article body"))
    body.click()
    body.send_keys(TEXT)
    ok(present("//*[@role='status' and contains(., 'Saved')]", 20), "types an article and it autosaves")

    ok(present("//*[contains(normalize-space(.), 'Grade') and not(*)]"), "readability grade shows")
    ok(present("//*[@aria-label='Article body']//span[contains(@class, 'hl-blue') and normalize-space(.)='quickly']"),
       "readability highlights mark the adverb as you type")

    click(by_label("Sans-serif font for this article"))
    time.sleep(1)
    family = driver.execute_script("return getComputedStyle(arguments[0]).fontFamily", find(by_label("Article body")))
    ok("Inter" in family, "font toggle switches the article to sans-serif")

    click("//*[@role='tab' and starts-with(normalize-space(.), 'Inspo') or @role='tab' and contains(@aria-label, 'Inspo')]")
    click("//button[contains(normalize-space(.), 'Add to Inspo')]")
    find("//dialog[@open]")
    find("//input[@id='add-inspo-title-field']").send_keys("Calm technology")
    find("//*[@id='add-inspo-excerpt']").send_keys("Technology should require the smallest possible amount of attention.")
    click("//dialog[@open]//button[@type='submit']")
    node = click(f"//button[starts-with(@aria-label, 'Article: Calm technology')]")
    find("//h1[normalize-space(.)='Calm technology']")
    ok(True, "adds an Inspo piece and opens it from the graph")

    click("//button[starts-with(normalize-space(.), 'Comment')]")
    if present(button("+ Add a comment"), 2):
        click(button("+ Add a comment"))
    composer = find("//textarea[@placeholder='Add a comment…']")
    composer.send_keys("Use this in the intro")
    click("//textarea[@placeholder='Add a comment…']/following::button[normalize-space(.)='Comment'][1]")
    ok(present(xp_text("Use this in the intro", "p"), 10) or present("//*[contains(text(), 'Use this in the intro')]"),
       "comments on the piece")

    piece_tab = click("//*[@role='tab' and contains(., 'Calm technology')]")
    piece_tab.send_keys(Keys.DELETE)
    ok(present(button("Undo"), 5), "closing a tab offers Undo")
    click(button("Undo"))
    ok(present("//*[@role='tab' and contains(., 'Calm technology')]", 5), "Undo reopens the tab")

    driver.refresh()
    find(button("Sign out"))
    click(f"//*[@role='tab' and contains(., 'Why slow pages lose readers')]")
    ok(present(f"//*[@aria-label='Article body' and contains(., 'Readers leave slow pages')]", 10),
       "article text is there after a reload")

    driver.set_window_size(360, 760)
    time.sleep(1)
    overflow = driver.execute_script(
        "return document.documentElement.scrollWidth - document.documentElement.clientWidth")
    ok(overflow <= 0, f"no horizontal scroll at 360 px (overflow {overflow})")
    ok(run_axe() == [], "axe: no violations at 360 px")
    driver.save_screenshot(f"{SHOTS}/xb-{BROWSER}-360.png")
    driver.set_window_size(1280, 900)
    time.sleep(1)

    for path in ["/bookmarklet", "/account"]:
        driver.get(BASE + path)
        find("//h1")
        ok(run_axe() == [], f"axe: no violations on {path}")
    driver.get(BASE + "/")
    find(button("Sign out"))
except Exception:
    driver.save_screenshot(f"{SHOTS}/xb-{BROWSER}-fail.png")
    raise
finally:
    try:
        driver.get(BASE + "/")
        find(button("Sign out"))
        deleted = driver.execute_async_script("""
            const [name, done] = arguments;
            const token = document.cookie.split('; ').find((c) => c.startsWith('XSRF-TOKEN=')).slice(11);
            fetch('/v1/projects').then((r) => r.json()).then(async (tree) => {
              const ids = tree.results[0].projects.filter((p) => p.name === name).map((p) => p.id);
              for (const id of ids)
                await fetch('/v1/projects/' + id, { method: 'DELETE', headers: { 'X-XSRF-TOKEN': decodeURIComponent(token) } });
              done(ids.length);
            });
        """, PROJECT)
        print("cleanup - deleted", deleted, "project(s) named", PROJECT)
    except Exception as error:  # cleanup only; the run already reported its result
        print("cleanup failed:", type(error).__name__)
    driver.quit()

print(f"{BROWSER}: {len(passed)} checks passed")
