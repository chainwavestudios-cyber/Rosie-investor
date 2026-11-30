const work = (id, title, role, route, dependsOn = []) => Object.freeze({ id, title, role, route, dependsOn: Object.freeze(dependsOn) });
const template = (...packages) => Object.freeze({ revision: 'v1', packages: Object.freeze(packages) });

// Enable templates through the current Core operator grant and the matching
// versioned CCTAS authority binding for the target applications.
export const missionTemplates = Object.freeze({
  'scoped-engineering': template(
    work('scope', 'Confirm the isolated work scope and acceptance criteria', 'commander', 'engineering'),
    work('implement', 'Implement and test the scoped change', 'backend', 'engineering', ['scope']),
  ),
  'product-build': template(
    work('design', 'Define implementation boundaries', 'architecture', 'engineering'),
    work('backend', 'Implement backend and persistence changes', 'backend', 'engineering', ['design']),
    work('frontend', 'Implement the user-facing workflow', 'frontend', 'engineering', ['design']),
    work('integration', 'Validate the integrated application', 'integration', 'engineering', ['backend', 'frontend']),
    work('certify', 'Verify the exact integrated candidate', 'testing', 'certification', ['integration']),
  ),
  'infrastructure-repair': template(
    work('triage', 'Scope infrastructure repair and rollback', 'infrastructure', 'emergency'),
    work('repair', 'Execute the scoped infrastructure repair', 'infrastructure', 'emergency', ['triage']),
    work('validate', 'Verify service health and rollback evidence', 'testing', 'certification', ['repair']),
  ),
  'application-reconstruction': template(
    work('recover', 'Read the verified application manifest', 'recovery', 'recovery'),
    work('design', 'Scope reconstruction and dependency replacement', 'architecture', 'engineering', ['recover']),
    work('schema', 'Prepare isolated schema and tenant boundaries', 'database', 'engineering', ['design']),
    work('rebuild', 'Reconstruct the application from verified source', 'backend', 'engineering', ['schema']),
    work('integrate', 'Verify native Core and provider contracts', 'integration', 'engineering', ['rebuild']),
    work('certify', 'Verify rebuild, isolation and rollback evidence', 'testing', 'certification', ['integrate']),
  ),
  'disaster-recovery': template(
    work('manifest', 'Verify the Guardian recovery manifest', 'recovery', 'recovery'),
    work('target', 'Confirm the isolated emergency target', 'infrastructure', 'emergency'),
    work('restore', 'Coordinate scoped recovery from verified artifacts', 'recovery', 'recovery', ['manifest', 'target']),
    work('verify', 'Verify recovered behavior and recovery evidence', 'testing', 'certification', ['restore']),
    work('document', 'Record the recovery and rollback evidence', 'documentation', 'engineering', ['verify']),
  ),
});
