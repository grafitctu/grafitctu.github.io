#!/usr/bin/env python
# -*- coding: utf-8 -*-

import gimp, gimpplugin, math, array, random
from gimpenums import *

pdb = gimp.pdb
import gtk, gimpui, gimpcolor
from gimpshelf import shelf


class filter_plugin(gimpplugin.plugin):

    def start(self):
        gimp.main(self.init, self.quit, self.query, self._run)

    def init(self):
        pass

    def quit(self):
        pass

    def query(self):
        gimp.install_procedure(
            "filter_plugin_pixelization_main",
            "Popis ..",
            "Help ..",
            "Jiri Chludil",
            "Jiri Chludil",
            "2020",
            "<Image>/Filters/My filter",
            "RGB*, GRAY*",
            PLUGIN,
            [  # next three parameters are common for all scripts that are inherited from gimpplugin.plugin
                (PDB_INT32, "run_mode", "Run mode"),
                (PDB_IMAGE, "image", "Input image"),
                (PDB_DRAWABLE, "drawable", "Input drawable"),
            ],
            []
        )

    def filter_plugin_pixelization_main(self, run_mode, image, drawable):
        pass


if __name__ == '__main__':
    filter_plugin().start()
