from pathlib import Path
from PySide6.QtCore import Qt, QTimer
from PySide6.QtGui import QPixmap
from PySide6.QtWidgets import QApplication, QLabel

app = QApplication([])
folder = Path(__file__).resolve().parent
eyes_open = QPixmap(str(folder / "miso.png"))
eyes_closed = QPixmap(str(folder / "blink.png"))
if eyes_open.isNull() or eyes_closed.isNull():
    raise SystemExit("Put miso.png and blink.png next to pet.py")

class Pet(QLabel):
    def mousePressEvent(self, event):
        if event.button() == Qt.RightButton:
            self.close()
        else:
            self.offset = event.position().toPoint()

    def mouseMoveEvent(self, event):
        if event.buttons() & Qt.LeftButton:
            self.move(event.globalPosition().toPoint() - self.offset)

    def blink(self):
        self.setPixmap(eyes_closed)
        QTimer.singleShot(150, lambda: self.setPixmap(eyes_open))

pet = Pet()
pet.setWindowFlags(Qt.FramelessWindowHint | Qt.WindowStaysOnTopHint)
pet.setAttribute(Qt.WA_TranslucentBackground)
pet.setPixmap(eyes_open)
pet.move(100, 100)
pet.show()
timer = QTimer()
timer.timeout.connect(pet.blink)
timer.start(3000)
app.exec()
