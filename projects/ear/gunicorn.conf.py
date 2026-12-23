"""Gunicorn reads this file from the directory it starts in; supervisor's command line adds the
bind address, the worker count and the timeout."""
import resource

# A query waits on Modal for up to a cold start (~10 s). Threads keep the page and the media
# answering meanwhile, without the memory of a second worker.
threads = 4

# The 2 GB server is shared: past this much memory EAR gets a MemoryError instead of taking the
# other sites down with it. It normally uses ~40 MB. Set here, not in post_fork, because --preload
# loads the app in the master; workers inherit it.
MEMORY_LIMIT = 512 * 1024 * 1024
resource.setrlimit(resource.RLIMIT_DATA, (MEMORY_LIMIT, MEMORY_LIMIT))
