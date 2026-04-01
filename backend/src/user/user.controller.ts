import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UserService } from './user.service';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  @ApiOperation({ summary: 'List active users (safe fields only)' })
  @ApiResponse({ status: 200, description: 'Users fetched successfully.' })
  async listUsers() {
    return this.userService.listActiveUsers();
  }
}
