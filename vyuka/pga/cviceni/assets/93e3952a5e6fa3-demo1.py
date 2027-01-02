#!/usr/bin/python

from gimpfu import *


def add_color_shift_1_plugin_main(image, drawable, level = 0):
   pass



register(
        "add-color-shift-1",
        "Posun barvy ve vsech kanalech.",
        "Posun barvy ve vsech kanalech.",
        "Jiri Chludil",
        "Jiri Chludil",
        "2020",
        "<Image>/Image/Add Color (v1)",
        "RGB*, GRAY*",
        [
             (PF_SLIDER, "level", "level:", 0, (-255, 255, 10)),
        ],
        [],
        add_color_shift_1_plugin_main)
main()
