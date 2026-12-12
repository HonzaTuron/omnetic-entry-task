import {Transform} from 'class-transformer';
import {IsBoolean, IsOptional, IsString, Length, MaxLength, ValidateIf} from 'class-validator';

const trim = ({value}: {value: unknown}) => (typeof value === 'string' ? value.trim() : value);
/** An empty or whitespace-only description is stored as null. */
const emptyToNull = ({value}: {value: unknown}) =>
  typeof value === 'string' ? value.trim() || null : value;

export class CreateTodoDto {
  /**
   * Required, 1-200 characters after trimming.
   * @example "Buy groceries"
   */
  @Transform(trim)
  @IsString()
  @Length(1, 200)
  title: string;

  /**
   * Optional, up to 5000 characters.
   * @example "Milk, eggs and bread"
   */
  @Transform(emptyToNull)
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string | null;
}

export class UpdateTodoDto {
  /**
   * 1-200 characters after trimming. Cannot be null.
   * @example "Buy groceries"
   */
  @Transform(trim)
  @ValidateIf((_, value) => value !== undefined) // unlike @IsOptional, lets null fail @IsString
  @IsString()
  @Length(1, 200)
  title?: string;

  /**
   * Up to 5000 characters; null or "" removes the description.
   * @example "Milk, eggs and bread"
   */
  @Transform(emptyToNull)
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string | null;

  /** true marks the todo as completed, false as incomplete. */
  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  completed?: boolean;
}
