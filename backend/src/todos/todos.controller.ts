import {Body, Controller, Delete, Get, HttpCode, Param, Patch, Post} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import {CurrentUser} from '../auth/current-user.decorator.js';
import type {UserDto} from '../auth/dto/user.dto.js';
import {ErrorResponseDto} from '../common/error-response.dto.js';
import {CreateTodoDto, UpdateTodoDto} from './dto/create-todo.dto.js';
import {TodoDto} from './dto/todo.dto.js';
import {TodosService} from './todos.service.js';

const KEY_PARAM = {name: 'key', description: 'Todo key', example: 'ZEN00001'};

@ApiTags('todos')
@ApiCookieAuth()
@ApiUnauthorizedResponse({type: ErrorResponseDto, description: 'Not logged in.'})
@Controller('todos')
export class TodosController {
  constructor(private readonly todos: TodosService) {}

  /** All todos of the logged-in user, oldest first. */
  @Get()
  @ApiOkResponse({type: [TodoDto]})
  list(@CurrentUser() user: UserDto): Promise<TodoDto[]> {
    return this.todos.list(user.id);
  }

  /** Creates a todo; the server assigns the next key. */
  @Post()
  @ApiCreatedResponse({type: TodoDto})
  @ApiBadRequestResponse({type: ErrorResponseDto})
  create(@CurrentUser() user: UserDto, @Body() body: CreateTodoDto): Promise<TodoDto> {
    return this.todos.create(user.id, body);
  }

  /** One todo, in full. */
  @Get(':key')
  @ApiParam(KEY_PARAM)
  @ApiOkResponse({type: TodoDto})
  @ApiNotFoundResponse({type: ErrorResponseDto})
  get(@CurrentUser() user: UserDto, @Param('key') key: string): Promise<TodoDto> {
    return this.todos.get(user.id, key);
  }

  /**
   * Changes the title or description, or marks the todo as completed or
   * incomplete (`completed`). Only the fields sent are changed.
   */
  @Patch(':key')
  @ApiParam(KEY_PARAM)
  @ApiOkResponse({type: TodoDto})
  @ApiBadRequestResponse({type: ErrorResponseDto})
  @ApiNotFoundResponse({type: ErrorResponseDto})
  update(
    @CurrentUser() user: UserDto,
    @Param('key') key: string,
    @Body() body: UpdateTodoDto
  ): Promise<TodoDto> {
    return this.todos.update(user.id, key, body);
  }

  /** Deletes a todo. Its key is never given to another todo. */
  @Delete(':key')
  @HttpCode(204)
  @ApiParam(KEY_PARAM)
  @ApiNoContentResponse({description: 'Deleted.'})
  @ApiNotFoundResponse({type: ErrorResponseDto})
  remove(@CurrentUser() user: UserDto, @Param('key') key: string): Promise<void> {
    return this.todos.remove(user.id, key);
  }
}
