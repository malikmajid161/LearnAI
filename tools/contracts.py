"""Validate local LearnAI schemas and data without retrieving remote resources."""

import argparse
import json
import sys
from pathlib import Path

from jsonschema import Draft202012Validator
from referencing import Registry, Resource
from referencing.jsonschema import DRAFT202012

DRAFT = "https://json-schema.org/draft/2020-12/schema"
ROOT = Path(__file__).resolve().parent.parent


def check(directory: Path) -> tuple[int, int]:
    schemas = {}
    resources = []
    identifiers = set()
    for path in sorted((directory / "schemas").glob("*.schema.json")):
        try:
            schema = json.loads(path.read_text(encoding="utf-8"))
            if not isinstance(schema, dict) or schema.get("$schema") != DRAFT:
                raise ValueError("must declare JSON Schema draft 2020-12")
            identifier = schema.get("$id")
            if not isinstance(identifier, str) or not identifier:
                raise ValueError("missing $id")
            if identifier in identifiers:
                raise ValueError("duplicate $id")
            Draft202012Validator.check_schema(schema)
            resources.append((identifier, Resource.from_contents(schema, DRAFT202012)))
            identifiers.add(identifier)
            schemas[path.name] = schema
        except Exception as error:
            raise ValueError(f"{path.name}: {error}") from error
    registry = Registry().with_resources(resources)
    data_count = 0
    for name in ("concepts", "constants"):
        try:
            data = json.loads((directory / f"{name}.json").read_text(encoding="utf-8"))
            schema_name = f"{name}.schema.json"
            if schema_name not in schemas:
                raise ValueError(f"missing {schema_name}")
            validator = Draft202012Validator(schemas[schema_name], registry=registry)
            error = next(validator.iter_errors(data), None)
            if error is not None:
                location = "/" + "/".join(str(part) for part in error.absolute_path)
                raise ValueError(f"{location}: {error.message}")
            if name == "concepts":
                ids = [concept["id"] for concept in data["concepts"]]
                if len(ids) != len(set(ids)):
                    raise ValueError("duplicate concept id")
            data_count += 1
        except Exception as error:
            raise ValueError(f"{name}.json: {error}") from error
    return len(schemas), data_count


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--contracts-dir", type=Path, default=ROOT / "contracts")
    directory = parser.parse_args().contracts_dir
    try:
        schema_count, data_count = check(directory)
    except Exception as error:
        print(f"Contract validation failed: {error}", file=sys.stderr)
        return 1
    print(f"{schema_count} schemas checked")
    print(f"{data_count} data files checked")
    return 0


if __name__ == "__main__":
    sys.exit(main())
