import type {SuiteConfiguration} from "sap/ui/test/starter/config";
export default {
	name: "QUnit test suite for the UI5 Application: mycompany.massinput",
	defaults: {
		page: "ui5://test-resources/mycompany/massinput/Test.qunit.html?testsuite={suite}&test={name}",
		qunit: {
			version: 2
		},
		sinon: {
			version: 4
		},
		ui5: {
			language: "EN",
			theme: "sap_horizon"
		},
		coverage: {
			only: ["mycompany/massinput/"],
			never: ["test-resources/mycompany/massinput/"]
		},
		loader: {
			paths: {
				"mycompany/massinput": "../"
			}
		}
	},
	tests: {
		"unit/unitTests": {
			title: "Unit tests for mycompany.massinput"
		},
		"integration/opaTests": {
			title: "Integration tests for mycompany.massinput"
		}
	}
} satisfies SuiteConfiguration;
