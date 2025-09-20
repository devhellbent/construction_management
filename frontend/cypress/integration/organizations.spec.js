// Simple E2E test for organizations
describe('Organizations E2E Tests', () => {
  beforeEach(() => {
    // Visit the organizations page
    cy.visit('http://localhost:3333/organizations');
  });

  it('should display organizations list page', () => {
    cy.contains('Organizations').should('be.visible');
    cy.contains('Manage your organizations').should('be.visible');
  });

  it('should navigate to create organization page', () => {
    cy.contains('New Organization').click();
    cy.url().should('include', '/organizations/create');
    cy.contains('Create Organization').should('be.visible');
  });

  it('should show form validation', () => {
    cy.visit('http://localhost:3333/organizations/create');
    cy.get('button[type="submit"]').click();
    
    // Should show validation errors
    cy.contains('Organization name is required').should('be.visible');
    cy.contains('Organization code is required').should('be.visible');
  });

  it('should create organization with valid data', () => {
    cy.visit('http://localhost:3333/organizations/create');
    
    cy.get('input[name="name"]').type('Test Organization');
    cy.get('input[name="code"]').type('TESTORG');
    
    cy.get('button[type="submit"]').click();
    
    // Should redirect to detail page or show success message
    cy.url().should('match', /\/organizations\/\d+/);
  });
});
