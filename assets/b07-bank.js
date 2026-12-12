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
  }
};
