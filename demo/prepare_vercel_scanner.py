"""One-time trusted preparation of the offline Semgrep worker snapshot.

Run with project-scoped Vercel Sandbox credentials, outside the public API.
No sample or candidate code is present while dependencies are installed.
"""
import asyncio
from vercel import sandbox
from vercel.sandbox import NetworkPolicy, SandboxResources


async def main():
    async with sandbox.create_sandbox(
        persistent=False, destroy=False, network_policy=NetworkPolicy.allow_all(),
        execution_time_limit=600, resources=SandboxResources(vcpus=2, memory=4096),
    ) as box:
        await box.run_command("python3", ["-m", "venv", "/vercel/sandbox/semgrep"], check=True, kill_after=60)
        await box.run_command("/vercel/sandbox/semgrep/bin/pip", ["install", "semgrep==1.188.0"], check=True, kill_after=480)
        result = await box.run_command("/vercel/sandbox/semgrep/bin/semgrep", ["--version"], check=True, capture_output=True, kill_after=30)
        if not result.stdout or result.stdout.decode().strip() != "1.188.0":
            raise RuntimeError("Unexpected scanner version")
        snapshot = await box.snapshot(expiration=7 * 24 * 60 * 60)
        print(f"Prepared scanner snapshot: {snapshot.id}")


if __name__ == "__main__":
    asyncio.run(main())
