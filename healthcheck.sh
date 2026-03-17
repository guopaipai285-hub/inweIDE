#!/bin/bash

# FutureIDE V1.7 健康检查脚本

APP_URL="http://localhost:3000"
MAX_RETRIES=3
RETRY_DELAY=5

echo "开始健康检查..."

for i in $(seq 1 $MAX_RETRIES); do
    echo "尝试 $i/$MAX_RETRIES..."

    # 检查应用是否响应
    HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" $APP_URL)

    if [ "$HTTP_CODE" = "200" ]; then
        echo "✓ 应用运行正常 (HTTP $HTTP_CODE)"
        exit 0
    else
        echo "✗ 应用响应异常 (HTTP $HTTP_CODE)"

        if [ $i -lt $MAX_RETRIES ]; then
            echo "等待 ${RETRY_DELAY}s 后重试..."
            sleep $RETRY_DELAY
        fi
    fi
done

echo "✗ 健康检查失败"
exit 1
