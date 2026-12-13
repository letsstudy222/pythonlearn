/* B07b original question and function-check bank. */
window.PKB07Bank={
  "topics": [
    {
      "id": "l8",
      "title": "List và tham chiếu",
      "q": [
        [
          "Dự đoán:\na = [1, 2]\nb = a\nb.append(3)\nprint(a)",
          [
            "[1, 2]",
            "[1, 2, 3]",
            "[3]"
          ],
          1,
          "Hai tên cùng tham chiếu list; append sửa đối tượng chung."
        ],
        [
          "Dự đoán:\na = [[1], [2]]\nb = a.copy()\nb[0].append(9)\nprint(a)",
          [
            "[[1], [2]]",
            "[[9], [2]]",
            "[[1, 9], [2]]"
          ],
          2,
          "Copy nông tạo list ngoài mới nhưng chia sẻ list con."
        ]
      ]
    },
    {
      "id": "l9",
      "title": "Hàm, return và scope",
      "q": [
        [
          "Dự đoán:\ndef f(x):\n    print(x * 2)\nr = f(3)\nprint(r)",
          [
            "6 rồi None",
            "6 rồi 6",
            "Chỉ 6"
          ],
          0,
          "print hiển thị, không trả kết quả của phép nhân. Hàm không return rõ ràng trả None."
        ],
        [
          "Dự đoán:\nx = 5\ndef f(x):\n    x = x + 1\n    return x\nprint(f(x), x)",
          [
            "6 6",
            "5 6",
            "6 5"
          ],
          2,
          "Tham số là tên cục bộ; phép gán x trong hàm không đổi tên x bên ngoài."
        ]
      ]
    },
    {
      "id": "l10",
      "title": "Dictionary, Tuple, Set",
      "q": [
        [
          "Dự đoán:\nd = {\"tra\": 2}\nprint(d.get(\"cafe\", 0), len(d))",
          [
            "0 2",
            "0 1",
            "KeyError"
          ],
          1,
          "get trả về giá trị mặc định nhưng không tạo khóa mới."
        ],
        [
          "Dự đoán:\na = [\"tra\", \"tra\", \"cafe\"]\nprint(len(set(a)))",
          [
            "3",
            "1",
            "2"
          ],
          2,
          "Set giữ các phần tử duy nhất. Không dựa vào thứ tự của Set."
        ]
      ]
    }
  ],
  "project": {
    "starter": "def tong_hop(orders):\n    # Tạo dict kết quả và cộng dồn từng đơn hợp lệ.\n    pass\n",
    "solution": "def tong_hop(orders):\n    ket_qua = {\"tra\": 0, \"cafe\": 0, \"total\": 0}\n    for don in orders:\n        mon = don[\"mon\"]\n        sl = don[\"sl\"]\n        if mon in (\"tra\", \"cafe\") and sl > 0:\n            ket_qua[mon] += sl\n            if mon == \"tra\":\n                ket_qua[\"total\"] += sl * 20000\n            else:\n                ket_qua[\"total\"] += sl * 30000\n    return ket_qua\n",
    "runnerSuffix": "\n\ndef _pk_ch2_check():\n    # Bộ kiểm thử tạo dữ liệu và gọi hàm của người học.\n    n = int(input())\n    orders = []\n    for i in range(n):\n        mon, sl = input().split()\n        orders.append({\"mon\": mon, \"sl\": int(sl)})\n    before = [d.copy() for d in orders]\n    result = tong_hop(orders)\n    if orders != before:\n        raise ValueError(\"Hàm đã thay đổi dữ liệu đầu vào\")\n    if type(result) is not dict or set(result) != {\"tra\", \"cafe\", \"total\"}:\n        raise TypeError(\"Hàm cần trả dict có đúng 3 khóa tra, cafe, total\")\n    for key in (\"tra\", \"cafe\", \"total\"):\n        if type(result[key]) is not int:\n            raise TypeError(\"Mỗi giá trị trả về phải là số nguyên\")\n        print(result[key])\n_pk_ch2_check()\n",
    "cases": [
      {
        "name": "Danh sách rỗng",
        "lines": [
          "0"
        ],
        "expected": "0\n0\n0"
      },
      {
        "name": "Một trà",
        "lines": [
          "1",
          "tra 1"
        ],
        "expected": "1\n0\n20000"
      },
      {
        "name": "Một cà phê",
        "lines": [
          "1",
          "cafe 2"
        ],
        "expected": "0\n2\n60000"
      },
      {
        "name": "Trùng món",
        "lines": [
          "2",
          "tra 2",
          "tra 3"
        ],
        "expected": "5\n0\n100000"
      },
      {
        "name": "Món không có",
        "lines": [
          "1",
          "banh 4"
        ],
        "expected": "0\n0\n0"
      },
      {
        "name": "Số lượng không dương",
        "lines": [
          "2",
          "tra 0",
          "cafe -1"
        ],
        "expected": "0\n0\n0"
      },
      {
        "name": "Hỗn hợp hợp lệ và không hợp lệ",
        "lines": [
          "5",
          "tra 2",
          "cafe 1",
          "tra -1",
          "banh 5",
          "tra 1"
        ],
        "expected": "3\n1\n90000"
      },
      {
        "name": "Trùng cả hai món",
        "lines": [
          "4",
          "cafe 3",
          "tra 4",
          "cafe 2",
          "tra 1"
        ],
        "expected": "5\n5\n250000"
      }
    ]
  },
  "variant": {
  "starter": "def tong_hop_gia(orders, prices):\n    # Tạo dict mới, dùng giá từ prices.\n    pass\n",
  "solution": "def tong_hop_gia(orders, prices):\n    result = {\"tra\": 0, \"cafe\": 0, \"total\": 0}\n    for don in orders:\n        mon = don[\"mon\"]\n        sl = don[\"sl\"]\n        if mon in (\"tra\", \"cafe\") and mon in prices and sl > 0:\n            result[mon] += sl\n            result[\"total\"] += sl * prices[mon]\n    return result\n",
  "runnerSuffix": "\n\ndef _pk_ch2_variant_check():\n    # Đọc bảng giá, rồi danh sách đơn hàng từ bộ test.\n    prices = {}\n    for _ in range(int(input())):\n        mon, price = input().split()\n        prices[mon] = int(price)\n    orders = []\n    for _ in range(int(input())):\n        mon, sl = input().split()\n        orders.append({\"mon\": mon, \"sl\": int(sl)})\n    before_orders = [d.copy() for d in orders]\n    before_prices = prices.copy()\n    def check_result(value):\n        if type(value) is not dict or set(value) != {\"tra\", \"cafe\", \"total\"}:\n            raise TypeError(\"Cần trả dict đúng 3 khóa tra, cafe, total\")\n        if any(type(value[k]) is not int for k in (\"tra\", \"cafe\", \"total\")):\n            raise TypeError(\"Mỗi giá trị phải là số nguyên (không phải bool)\")\n    result = tong_hop_gia(orders, prices)\n    check_result(result)\n    if orders != before_orders or prices != before_prices:\n        raise ValueError(\"Hàm đã thay đổi dữ liệu đầu vào\")\n    first = result.copy()\n    # Hai lần gọi trong cùng phiên Python: không dùng chung dict kết quả.\n    empty = []\n    other = tong_hop_gia(empty, prices)\n    check_result(other)\n    if empty or prices != before_prices or orders != before_orders:\n        raise ValueError(\"Hàm đã thay đổi dữ liệu đầu vào\")\n    if other is result or other != {\"tra\": 0, \"cafe\": 0, \"total\": 0} or result != first:\n        raise ValueError(\"Hai lần gọi hàm phải có kết quả độc lập; đơn rỗng trả 0\")\n    for key in (\"tra\", \"cafe\", \"total\"):\n        print(result[key])\n_pk_ch2_variant_check()\n",
  "cases": [
    {
      "name": "Bảng giá mới",
      "lines": [
        "2",
        "tra 25000",
        "cafe 35000",
        "3",
        "tra 2",
        "cafe 1",
        "banh 4"
      ],
      "expected": "2\n1\n85000",
      "hint": "Lấy giá từ prices, không dùng giá cố định của bài gốc."
    },
    {
      "name": "Không có đơn",
      "lines": [
        "2",
        "tra 25000",
        "cafe 35000",
        "0"
      ],
      "expected": "0\n0\n0",
      "hint": "Khởi tạo kết quả mới mỗi lần gọi; return cả khi list rỗng."
    },
    {
      "name": "Giá bằng 0",
      "lines": [
        "2",
        "tra 0",
        "cafe 35000",
        "2",
        "tra 3",
        "cafe 1"
      ],
      "expected": "3\n1\n35000",
      "hint": "Giá 0 vẫn hợp lệ, phải đếm số phần; kiểm tra khóa bằng in."
    },
    {
      "name": "Thiếu giá một món",
      "lines": [
        "1",
        "tra 25000",
        "2",
        "tra 1",
        "cafe 2"
      ],
      "expected": "1\n0\n25000",
      "hint": "Bỏ qua món không có giá, không tự coi giá thiếu là 0."
    },
    {
      "name": "Bảng giá rỗng",
      "lines": [
        "0",
        "2",
        "tra 2",
        "cafe 1"
      ],
      "expected": "0\n0\n0",
      "hint": "Không có giá thì không có đơn hợp lệ."
    },
    {
      "name": "Đơn trùng món",
      "lines": [
        "2",
        "tra 100",
        "cafe 200",
        "4",
        "tra 2",
        "cafe 2",
        "tra 3",
        "cafe 1"
      ],
      "expected": "5\n3\n1100",
      "hint": "Cộng dồn số phần và tiền; không ghi đè."
    },
    {
      "name": "Số lượng sai và món lạ",
      "lines": [
        "2",
        "tra 25000",
        "cafe 35000",
        "4",
        "tra 0",
        "cafe -2",
        "banh 5",
        "cafe 1"
      ],
      "expected": "0\n1\n35000",
      "hint": "Chỉ số lượng dương, món tra/cafe và có giá mới hợp lệ."
    },
    {
      "name": "Thứ tự giá khác, số nguyên lớn",
      "lines": [
        "2",
        "cafe 500000",
        "tra 1000000",
        "3",
        "cafe 2",
        "tra 5",
        "cafe 1"
      ],
      "expected": "5\n3\n6500000",
      "hint": "Không phụ thuộc thứ tự bảng giá; dùng số nguyên và cộng dồn."
    }
  ]
}
};
