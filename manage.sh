#!/usr/bin/env bash
# ==============================================================================
# QUIZ APP — BỘ QUẢN LÝ DỊCH VỤ DỰ ÁN (SERVICE MANAGER)
# Đường dẫn: /mnt/Data-SSD/personal/quiz/manage.sh
# Quản lý giao diện Web Next.js (Port 3000)
# ==============================================================================

set -eo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "${PROJECT_DIR}"

LOGS_DIR="${PROJECT_DIR}/logs"
mkdir -p "${LOGS_DIR}"

DEV_LOG="${LOGS_DIR}/dev.log"
DEV_PID_FILE="${LOGS_DIR}/dev.pid"

C_RESET='\033[0m'
C_RED='\033[0;31m'
C_GREEN='\033[0;32m'
C_YELLOW='\033[1;33m'
C_BLUE='\033[0;34m'
C_CYAN='\033[0;36m'
C_BOLD='\033[1m'

print_header() {
  echo -e "${C_CYAN}==============================================================================${C_RESET}"
  echo -e "${C_BOLD}${C_BLUE}     QUIZ APP (NEXT.JS) — BỘ ĐIỀU KHIỂN DỊCH VỤ${C_RESET}"
  echo -e "${C_CYAN}==============================================================================${C_RESET}"
}

get_quiz_pid() {
  if [ -f "${DEV_PID_FILE}" ]; then
    local pid
    pid=$(cat "${DEV_PID_FILE}" 2>/dev/null || true)
    if [ -n "${pid}" ] && kill -0 "${pid}" 2>/dev/null; then
      echo "${pid}"
      return
    fi
  fi
  local port_pid
  port_pid=$(ss -tulpn 2>/dev/null | grep -E ":3000\b" | grep -o 'pid=[0-9]*' | head -n 1 | cut -d= -f2 || true)
  if [ -n "${port_pid}" ]; then
    echo "${port_pid}"
    return
  fi
  pgrep -f "next-server|next dev" | head -n 1 || true
}

cmd_status() {
  print_header
  echo -e "${C_BOLD}▶ TRẠNG THÁI ỨNG DỤNG QUIZ (PORT 3000):${C_RESET}\n"

  local pid
  pid=$(get_quiz_pid)
  echo -n " [1] Next.js Web App: "
  if [ -n "${pid}" ]; then
    echo -e "${C_GREEN}ĐANG CHẠY (RUNNING)${C_RESET} — PID: ${C_BOLD}${pid}${C_RESET} (http://localhost:3000)"
  else
    echo -e "${C_RED}ĐÃ DỪNG (STOPPED)${C_RESET}"
  fi
  echo ""
}

cmd_dev() {
  echo -e "${C_BLUE}Đang khởi động Next.js Dev Server (Port 3000)...${C_RESET}"
  local pid
  pid=$(get_quiz_pid)
  if [ -n "${pid}" ]; then
    echo -e "${C_YELLOW}Dịch vụ đang chạy với PID: ${pid}.${C_RESET}"
    return 0
  fi
  nohup npm run dev > "${DEV_LOG}" 2>&1 &
  local new_pid=$!
  echo "${new_pid}" > "${DEV_PID_FILE}"
  sleep 2
  if kill -0 "${new_pid}" 2>/dev/null; then
    echo -e "${C_GREEN}✔ Đã khởi động Next.js Dev trên http://localhost:3000 (PID: ${new_pid}). Log: ${DEV_LOG}${C_RESET}"
  else
    echo -e "${C_RED}[LỖI] Khởi động thất bại. Xem log: ${DEV_LOG}${C_RESET}"
  fi
}

cmd_stop() {
  echo -e "${C_BLUE}Đang dừng ứng dụng Quiz...${C_RESET}"
  local pid
  pid=$(get_quiz_pid)
  if [ -n "${pid}" ]; then
    kill "${pid}" 2>/dev/null || true
    sleep 1
    kill -9 "${pid}" 2>/dev/null || true
    rm -f "${DEV_PID_FILE}"
    echo -e "${C_GREEN}✔ Đã dừng dịch vụ (PID: ${pid}).${C_RESET}"
  else
    echo -e "${C_YELLOW}Dịch vụ hiện không chạy.${C_RESET}"
  fi
  local lingering
  lingering=$(ss -tulpn 2>/dev/null | grep -E ":3000\b" | grep -o 'pid=[0-9]*' | cut -d= -f2 || true)
  if [ -n "${lingering}" ]; then
    echo "${lingering}" | xargs kill -9 2>/dev/null || true
  fi
}

cmd_logs() {
  local lines="${1:-50}"
  echo -e "${C_CYAN}Theo dõi console log (${DEV_LOG}) (Nhấn Ctrl+C để thoát)...${C_RESET}"
  touch "${DEV_LOG}"
  tail -f -n "${lines}" "${DEV_LOG}"
}

cmd_menu() {
  cmd_status
  echo -e "${C_BOLD}DANH SÁCH THAO TÁC:${C_RESET}"
  echo -e "  ${C_GREEN}1)${C_RESET} Status - Xem trạng thái"
  echo -e "  ${C_GREEN}2)${C_RESET} Dev    - Chạy môi trường phát triển (npm run dev)"
  echo -e "  ${C_GREEN}3)${C_RESET} Stop   - Dừng dịch vụ"
  echo -e "  ${C_GREEN}4)${C_RESET} Logs   - Xem console logs"
  echo -e "  ${C_RED}0)${C_RESET} Thoát"
  echo ""
  read -r -p "Chọn số thao tác [0-4]: " choice
  case "${choice}" in
    1) cmd_status ;;
    2) cmd_dev ;;
    3) cmd_stop ;;
    4) cmd_logs 50 ;;
    0) exit 0 ;;
    *) echo -e "${C_RED}Lựa chọn không hợp lệ.${C_RESET}" ;;
  esac
}

ACTION="$1"
EXTRA="$2"

case "${ACTION}" in
  status) cmd_status ;;
  dev|start) cmd_dev ;;
  stop) cmd_stop ;;
  logs) cmd_logs "${EXTRA:-50}" ;;
  help|--help|-h)
    echo -e "${C_BOLD}Cách sử dụng:${C_RESET} $0 [status|dev|stop|logs]"
    ;;
  "") cmd_menu ;;
  *)
    echo -e "${C_RED}Lệnh không hợp lệ: ${ACTION}.${C_RESET}"
    exit 1
    ;;
esac
