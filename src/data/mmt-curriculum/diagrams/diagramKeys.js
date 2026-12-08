/**
 * Danh sách chuẩn (thuần JS) gồm 30 khóa sơ đồ SVG minh họa lý thuyết môn Mạng Máy tính.
 * Tách riêng khỏi tệp JSX để bộ kiểm thử Node (`node --test`) có thể xác thực trực tiếp.
 */

export const DIAGRAM_KEYS = [
  // Chương 1: Tổng quan & Phân tầng (8 sơ đồ)
  "topology_comparison",
  "device_domains",
  "duplex_modes",
  "switching_comparison",
  "osi_tcpip_mapping",
  "encapsulation_addressing",
  "nodal_delay_pipeline",
  "client_server_vs_p2p",

  // Chương 2: Tầng Liên kết Dữ liệu & LAN (6 sơ đồ)
  "bit_stuffing_flow",
  "crc_division_flow",
  "arq_sliding_window",
  "csma_cd_vs_ca",
  "ethernet_frame_mac",
  "switch_vlan_trunk",

  // Chương 3: Tầng Mạng, IP & Định tuyến (6 sơ đồ)
  "routing_vs_forwarding",
  "ipv4_classes_cidr",
  "ipv4_header_fragmentation",
  "dhcp_dora_arp",
  "nat_pat_table",
  "igp_egp_routing",

  // Chương 4: Tầng Giao vận UDP & TCP (3 sơ đồ)
  "demux_udp_vs_tcp",
  "tcp_header_handshake",
  "tcp_congestion_reno",

  // Chương 5: Tầng Ứng dụng (4 sơ đồ)
  "http_rtt_timeline",
  "dns_hierarchy_resolution",
  "email_ftp_architecture",
  "socket_tcp_flow",

  // Chương 6 & 7: Thực hành, Tầng Vật lý & An toàn mạng (3 sơ đồ)
  "cisco_ios_stp",
  "line_coding_waveforms",
  "crypto_signature_ipsec",
];

export const DIAGRAM_KEY_SET = new Set(DIAGRAM_KEYS);
