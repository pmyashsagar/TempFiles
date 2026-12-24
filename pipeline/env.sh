# . /home/user/tempfiles/pipeline/env.sh    First thing in EVERY command: settings are lost between commands.
export REPO=$(cd "$(dirname "${BASH_SOURCE[0]:-$0}")/.." && pwd); export LIB=$REPO/lib PATH=/root/ffbin:$PATH
