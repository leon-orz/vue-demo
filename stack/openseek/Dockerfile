# OpenSeek 容器镜像。
# 构建上下文是 .sidecars/openseek（第三方源码，不提交）。
# 说明见 stack/openseek/README.md。
FROM python:3.11-slim

WORKDIR /app

# 国内网络用清华镜像，避免 PyPI 超时。
ENV PIP_INDEX_URL=https://pypi.tuna.tsinghua.edu.cn/simple

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 2666

CMD ["python", "-m", "uvicorn", "api:app", "--host", "0.0.0.0", "--port", "2666"]
