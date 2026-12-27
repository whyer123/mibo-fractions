#!/bin/bash
export LD_LIBRARY_PATH=$HOME/mibo-fractions/tools/syslibs/root/usr/lib/x86_64-linux-gnu
exec memcap 4G node "$@"
