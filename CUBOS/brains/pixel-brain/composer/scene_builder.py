from PIL import Image


class Scene:
    """Layered pixel scene with a parallax camera."""

    def __init__(self, width=180, height=320, background=(20, 14, 30, 255)):
        self.width = width
        self.height = height
        self.background = background
        self.layers = []

    def add(self, name, image, x=0, y=0, depth=1.0, scale=1):
        if scale != 1:
            image = image.resize((image.width * scale, image.height * scale), Image.NEAREST)
        self.layers.append({"name": name, "image": image, "x": x, "y": y, "depth": depth})
        return self

    def set_image(self, name, image):
        for layer in self.layers:
            if layer["name"] == name:
                layer["image"] = image
                return
        raise KeyError(name)

    def render(self, camera_x=0.0):
        out = Image.new("RGBA", (self.width, self.height), self.background)
        for layer in self.layers:
            ox = round(layer["x"] - camera_x * layer["depth"])
            oy = round(layer["y"])
            out.paste(layer["image"], (ox, oy), layer["image"])
        return out
