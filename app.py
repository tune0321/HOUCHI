from flask import Flask, render_template_string, request, redirect, url_for
from models import Monster, Equipment, Skill

app = Flask(__name__)

# プロトタイプ用のグローバルインスタンス
monster = Monster(name="ゴブリン")
equipment = Equipment(name="鉄の剣")
skill = Skill(name="スラッシュ")

HTML_TEMPLATE = """
<!doctype html>
<html lang="ja">
  <head>
    <meta charset="utf-8">
    <title>放置ゲームプロトタイプ</title>
  </head>
  <body>
    <h1>放置ゲームプロトタイプ</h1>
    <h2>モンスター情報</h2>
    <p>名前: {{ monster.name }}</p>
    <p>レベル: {{ monster.level }}</p>
    <p>経験値: {{ monster.xp }} / {{ monster.next_level_xp }}</p>
    <form action="{{ url_for('gain_xp') }}" method="post">
      <input type="number" name="xp" placeholder="XPを入力" required>
      <button type="submit">経験値追加</button>
    </form>
    <h2>装備情報</h2>
    <p>装備名: {{ equipment.name }}</p>
    <p>装備レベル: {{ equipment.level }}</p>
    <form action="{{ url_for('enhance_equipment') }}" method="post">
      <button type="submit">装備強化</button>
    </form>
    <h2>スキル情報</h2>
    <p>スキル名: {{ skill.name }}</p>
    <p>スキルパワー: {{ skill.power }}</p>
    <form action="{{ url_for('enhance_skill') }}" method="post">
      <button type="submit">スキル強化</button>
    </form>
  </body>
</html>
"""

@app.route("/", methods=["GET"])
def index():
    return render_template_string(HTML_TEMPLATE, monster=monster, equipment=equipment, skill=skill)

@app.route("/gain_xp", methods=["POST"])
def gain_xp():
    try:
        xp_amount = int(request.form.get("xp", "0"))
    except ValueError:
        xp_amount = 0
    monster.gain_xp(xp_amount)
    return redirect(url_for('index'))

@app.route("/enhance_equipment", methods=["POST"])
def enhance_equipment():
    equipment.enhance()
    return redirect(url_for('index'))

@app.route("/enhance_skill", methods=["POST"])
def enhance_skill():
    skill.enhance()
    return redirect(url_for('index'))

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
