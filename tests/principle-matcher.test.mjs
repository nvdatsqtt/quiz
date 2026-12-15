import test from "node:test";
import assert from "node:assert/strict";
import { selectBestPrinciple } from "../src/lib/principleMatcher.js";

const TOPOLOGY_PRINCIPLES = [
  "Phân loại theo phạm vi địa lý: PAN (cá nhân vài mét — Bluetooth/đồng hồ thông minh), LAN (cục bộ tòa nhà/cơ quan), MAN (đô thị thành phố), WAN (diện rộng liên tỉnh/quốc gia).",
  "Topology vật lý cốt lõi: Bus (1 cáp trục chung, đứt cáp trục là sập toàn mạng), Ring (vòng khép kín), Star (mọi máy nối vào hub/switch trung tâm — dễ quản trị nhưng trung tâm là điểm lỗi đơn), Tree (phân cấp nhiều tầng phù hợp tổ chức lớn), Mesh (nối đa đường — độ dự phòng cao nhất, dùng cho mạng xương sống).",
  "Trong mạng LAN, Segment là một phân đoạn mạng dùng chung môi trường/miền cục bộ, còn Backbone (mạng trục) là liên kết tốc độ cao nối nhiều segment/switch lại với nhau."
];

test("selectBestPrinciple chọn đúng nguyên lý Mesh/Topology thay vì PAN/LAN/MAN/WAN", () => {
  const picked = selectBestPrinciple({
    question: "Ưu điểm nổi bật của cấu trúc liên kết lưới (Mesh) so với Star hoặc Bus là gì?",
    answer: "Có nhiều đường dự phòng nên vẫn liên lạc được khi một liên kết hoặc nút hỏng.",
    directHint: "Đúng: nhiều đường thay thế làm tăng độ tin cậy và khả năng chịu lỗi.",
    corePrinciples: TOPOLOGY_PRINCIPLES
  });

  assert.ok(picked && picked.includes("Topology vật lý cốt lõi"));
  assert.ok(picked.includes("Mesh"));
});

test("selectBestPrinciple chọn đúng nguyên lý phạm vi địa lý khi hỏi về LAN/WAN", () => {
  const picked = selectBestPrinciple({
    question: "Mạng kết nối các văn phòng ở nhiều tỉnh thành khác nhau thuộc loại nào?",
    answer: "WAN (Wide Area Network)",
    directHint: "Đúng: WAN phủ phạm vi liên tỉnh hoặc quốc gia.",
    corePrinciples: TOPOLOGY_PRINCIPLES
  });

  assert.ok(picked && picked.includes("Phân loại theo phạm vi địa lý"));
});

test("selectBestPrinciple chọn đúng nguyên lý Segment/Backbone", () => {
  const picked = selectBestPrinciple({
    question: "Liên kết tốc độ cao nối nhiều phân đoạn mạng (Segment) trong tòa nhà gọi là gì?",
    answer: "Backbone (mạng trục)",
    directHint: "Đúng: Backbone nối nhiều segment lại với nhau.",
    corePrinciples: TOPOLOGY_PRINCIPLES
  });

  assert.ok(picked && picked.includes("Segment"));
  assert.ok(picked.includes("Backbone"));
});

test("selectBestPrinciple trả về null khi câu hỏi không khớp đủ ngưỡng an toàn", () => {
  const picked = selectBestPrinciple({
    question: "Câu hỏi tổng quát không nhắc từ khóa nào.",
    answer: "Lựa chọn A",
    directHint: "Đúng.",
    corePrinciples: TOPOLOGY_PRINCIPLES
  });

  assert.equal(picked, null);
});
