# Python 3.9 slim イメージを使用
FROM python:3.9-slim

# 作業ディレクトリの設定
WORKDIR /app

# 依存パッケージのインストール
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# アプリケーションコードをコピー
COPY . .

# ポート 5000 を公開
EXPOSE 5000

# アプリケーションの起動
CMD ["python", "app.py"]
