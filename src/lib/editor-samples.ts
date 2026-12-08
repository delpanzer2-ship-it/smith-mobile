export const EDITOR_SAMPLES: Record<string, string> = {
  'main.py': `# SMITH Core - Main Entry
import asyncio
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))

from core.orchestrator import Orchestrator
from core.memory import Memory
from config import load_config

async def main():
    config = load_config()
    memory = Memory(config.memory_path)
    orch = Orchestrator(config, memory)
    print("🚀 SMITH starting...")
    await orch.run()

if __name__ == "__main__":
    asyncio.run(main())
`,

  'orchestrator.py': `# Core Orchestrator
from __future__ import annotations
import json
import time
from typing import Dict, List, Optional, Any
from dataclasses import dataclass, field
from enum import Enum

class JobStatus(Enum):
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"
    INTERRUPTED = "interrupted"

@dataclass
class Job:
    id: str
    name: str
    payload: Dict[str, Any]
    status: JobStatus = JobStatus.PENDING
    result: Optional[Any] = None
    error: Optional[str] = None
    created_at: float = field(default_factory=time.time)
    started_at: Optional[float] = None
    completed_at: Optional[float] = None

class Orchestrator:
    def __init__(self, config, memory):
        self.config = config
        self.memory = memory
        self.jobs: Dict[str, Job] = {}
        self._job_table: Dict[str, str] = {}
        self.running = False

    async def run(self):
        self.running = True
        print("Orchestrator started")
        while self.running:
            await self._process_jobs()
            await asyncio.sleep(0.1)

    async def _process_jobs(self):
        for jid, job in list(self.jobs.items()):
            if job.status == JobStatus.PENDING:
                await self._execute_job(job)

    async def _execute_job(self, job: Job):
        job.status = JobStatus.RUNNING
        job.started_at = time.time()
        try:
            job.result = {"status": "ok"}
            job.status = JobStatus.COMPLETED
        except Exception as e:
            job.error = str(e)
            job.status = JobStatus.FAILED
        finally:
            job.completed_at = time.time()
            self._save_jobs()

    def _save_jobs(self):
        pass
`
};