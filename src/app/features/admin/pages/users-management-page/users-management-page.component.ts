import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { UserService } from '../../../../services/user.service';
import { I18nService } from '../../../../core/i18n/i18n.service';

@Component({
  selector: 'app-users-management-page',
  templateUrl: './users-management-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsersManagementPageComponent {
  protected readonly t = inject(I18nService).t;

  private userService = inject(UserService);

  private usersResource = rxResource({ stream: () => this.userService.getUsers() });

  search = signal('');
  isLoading = this.usersResource.isLoading;
  error = this.usersResource.error;

  users = computed(() => {
    const term = this.search().trim().toLowerCase();
    const all = this.usersResource.value() ?? [];
    if (!term) return all;
    return all.filter(user => `${user.firstName} ${user.lastName} ${user.email}`.toLowerCase().includes(term));
  });

  totalUsers = computed(() => this.usersResource.value()?.length ?? 0);

  roleLabel(role: string) {
    return role === 'ROLE_ADMIN' ? this.t().adminUsers.roleAdmin : this.t().adminUsers.roleCustomer;
  }

  initials(firstName: string, lastName: string) {
    return `${firstName?.charAt(0) ?? ''}${lastName?.charAt(0) ?? ''}`.toUpperCase();
  }

  reload() {
    this.usersResource.reload();
  }
}
