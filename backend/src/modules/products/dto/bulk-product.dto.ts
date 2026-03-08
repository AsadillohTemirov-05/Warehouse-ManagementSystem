import { IsArray, IsEnum, IsNotEmpty, IsString, ArrayMinSize } from 'class-validator';

export enum BulkAction {
  ACTIVATE = 'activate',
  DEACTIVATE = 'deactivate',
  DELETE = 'delete',
}

export class BulkActionDto {
  @IsArray({ message: 'ids array bo\'lishi kerak' })
  @ArrayMinSize(1, { message: 'Kamida 1 ta id kiritilishi kerak' })
  @IsString({ each: true })
  ids: string[];

  @IsNotEmpty()
  @IsEnum(BulkAction, { message: 'Action: activate | deactivate | delete' })
  action: BulkAction;
}