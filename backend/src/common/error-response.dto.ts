import {ApiProperty} from '@nestjs/swagger';

/** Shape of every error body (Nest's default exception filter). */
export class ErrorResponseDto {
  /** HTTP status code. */
  statusCode: number;

  /** Human-readable reason; validation errors list one message per invalid field. */
  @ApiProperty({oneOf: [{type: 'string'}, {type: 'array', items: {type: 'string'}}]})
  message: string | string[];

  /** HTTP status text, e.g. `Bad Request`. */
  error?: string;
}
