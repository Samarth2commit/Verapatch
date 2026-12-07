# Controlled demo sample

This fixture is intentionally vulnerable and is **not** a real application.
From the repository root, run:

```sh
python3 -m demo.setup_sample
python3 -m unittest discover -s demo/tests -v
```

Setup creates (or resets) only `.demo/sample_repo`, a disposable Git repository
owned by this tool, and records its actual base commit and reference-test digest
in `.demo/sample.json`. It refuses a pre-existing unowned or symlinked sample.
The runtime directory is ignored by Git. Do not put personal work in it.

The separate `reference_tests/` suite checks a normal SQLite lookup and a SQL
injection. It is designed for the future restricted runner, mounted read-only
outside the candidate, and deliberately refuses to run without that runner's
environment. The vulnerable baseline should fail the injection regression;
this is an expected test target, not a claim that a test has run. Never execute
candidate code, package installers, scanner rules or build scripts on the host.

The dependency file is input for a later offline scanner demonstration; setup
does not install it. No CVE, scanner outcome, or fixed version is asserted.
