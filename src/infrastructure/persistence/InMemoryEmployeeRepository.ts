import { Employee } from '@/domain/entities/Employee';
import type {
  EmployeeSearchCriteria,
  IEmployeeRepository,
} from '@/domain/repositories/IEmployeeRepository';
import { Department } from '@/domain/value-objects/Department';
import { Email } from '@/domain/value-objects/Email';
import { UniqueId } from '@/domain/value-objects/UniqueId';

/**
 * InMemoryEmployeeRepository — Infrastructure
 *
 * In-memory implementation of IEmployeeRepository pre-seeded with a
 * directory of sample employees so the UI is interactive out of the box.
 *
 * Infrastructure layer — implements a domain interface; no business logic.
 */
export class InMemoryEmployeeRepository implements IEmployeeRepository {
  private readonly store = new Map<string, Employee>();

  constructor() {
    this.seed();
  }

  async save(employee: Employee): Promise<void> {
    this.store.set(employee.id.value, employee);
  }

  async findById(id: UniqueId): Promise<Employee | null> {
    return this.store.get(id.value) ?? null;
  }

  async findAll(): Promise<Employee[]> {
    return this.sortedByName(Array.from(this.store.values()));
  }

  async search(criteria: EmployeeSearchCriteria): Promise<Employee[]> {
    const query = criteria.query?.trim() ?? '';
    const { department, limit } = criteria;

    const matched: Employee[] = [];
    for (const employee of this.store.values()) {
      if (department && !employee.department.equals(department)) continue;
      if (query.length > 0 && !employee.matches(query)) continue;
      matched.push(employee);
    }

    const sorted = this.sortedByName(matched);
    return typeof limit === 'number' ? sorted.slice(0, limit) : sorted;
  }

  /** Test helper — clears the store between tests. */
  clear(): void {
    this.store.clear();
  }

  private sortedByName(employees: Employee[]): Employee[] {
    return [...employees].sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }),
    );
  }

  private seed(): void {
    const seedData: ReadonlyArray<{
      id: string;
      name: string;
      email: string;
      department: string;
      position: string;
      hiredAt: string;
    }> = [
      { id: 'emp-001', name: 'Ada Lovelace',       email: 'ada.lovelace@acme.test',       department: 'Engineering', position: 'Principal Engineer',  hiredAt: '2019-03-12' },
      { id: 'emp-002', name: 'Alan Turing',        email: 'alan.turing@acme.test',        department: 'Engineering', position: 'Staff Engineer',      hiredAt: '2020-06-01' },
      { id: 'emp-003', name: 'Grace Hopper',       email: 'grace.hopper@acme.test',       department: 'Engineering', position: 'Engineering Manager', hiredAt: '2018-09-23' },
      { id: 'emp-004', name: 'Linus Torvalds',     email: 'linus.torvalds@acme.test',     department: 'Engineering', position: 'Senior Engineer',     hiredAt: '2021-02-15' },
      { id: 'emp-005', name: 'Margaret Hamilton',  email: 'margaret.hamilton@acme.test',  department: 'Product',     position: 'Product Manager',     hiredAt: '2019-11-04' },
      { id: 'emp-006', name: 'Donald Knuth',       email: 'donald.knuth@acme.test',       department: 'Product',     position: 'Senior Product Manager', hiredAt: '2017-05-30' },
      { id: 'emp-007', name: 'Brian Kernighan',    email: 'brian.kernighan@acme.test',    department: 'Design',      position: 'Design Lead',         hiredAt: '2020-01-19' },
      { id: 'emp-008', name: 'Barbara Liskov',     email: 'barbara.liskov@acme.test',     department: 'Design',      position: 'Senior Designer',     hiredAt: '2022-07-08' },
      { id: 'emp-009', name: 'John von Neumann',   email: 'john.vonneumann@acme.test',    department: 'Marketing',   position: 'Marketing Lead',      hiredAt: '2021-10-11' },
      { id: 'emp-010', name: 'Edsger Dijkstra',    email: 'edsger.dijkstra@acme.test',    department: 'Sales',       position: 'Account Executive',   hiredAt: '2022-03-22' },
      { id: 'emp-011', name: 'Dennis Ritchie',     email: 'dennis.ritchie@acme.test',     department: 'Support',     position: 'Support Engineer',    hiredAt: '2023-01-09' },
      { id: 'emp-012', name: 'Ken Thompson',       email: 'ken.thompson@acme.test',       department: 'Operations',  position: 'Operations Manager',  hiredAt: '2020-04-17' },
      { id: 'emp-013', name: 'Radia Perlman',      email: 'radia.perlman@acme.test',      department: 'Finance',     position: 'Finance Analyst',     hiredAt: '2021-08-02' },
      { id: 'emp-014', name: 'Katherine Johnson',  email: 'katherine.johnson@acme.test',  department: 'People',      position: 'People Operations',   hiredAt: '2019-05-14' },
      { id: 'emp-015', name: 'Tim Berners-Lee',    email: 'tim.berners-lee@acme.test',    department: 'Engineering', position: 'Tech Lead',           hiredAt: '2018-02-28' },
    ];

    for (const row of seedData) {
      const employee = new Employee({
        id: new UniqueId(row.id),
        name: row.name,
        email: new Email(row.email),
        department: new Department(row.department),
        position: row.position,
        hiredAt: new Date(row.hiredAt),
      });
      this.store.set(employee.id.value, employee);
    }
  }
}
