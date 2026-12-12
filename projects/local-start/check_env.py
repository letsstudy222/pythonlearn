"""Doc thong tin Python dang chay; khong ghi file, khong gui mang."""
import sys

print("Interpreter:", sys.executable)
print("Thu muc Python:", sys.prefix)
print("Python goc:", sys.base_prefix)
print("Trong venv:", sys.prefix != sys.base_prefix)
