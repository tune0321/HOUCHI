class Monster:
    def __init__(self, name="モンスター"):
        self.name = name
        self.level = 1
        self.xp = 0
        self.next_level_xp = 100

    def gain_xp(self, amount):
        self.xp += amount
        while self.xp >= self.next_level_xp:
            self.xp -= self.next_level_xp
            self.level_up()

    def level_up(self):
        self.level += 1
        self.next_level_xp = int(self.next_level_xp * 1.2)
        print(f"{self.name} reached level {self.level}!")
        # 例として、レベル10で進化を実施
        if self.level == 10:
            self.evolve()

    def evolve(self):
        print(f"{self.name} has evolved!")
        # プロトタイプでは、進化は単にメッセージ出力のみ

class Equipment:
    def __init__(self, name):
        self.name = name
        self.level = 1

    def enhance(self):
        self.level += 1
        print(f"{self.name} enhanced to level {self.level}!")

class Skill:
    def __init__(self, name):
        self.name = name
        self.power = 1

    def enhance(self):
        self.power += 1
        print(f"{self.name} skill enhanced to power {self.power}!")
