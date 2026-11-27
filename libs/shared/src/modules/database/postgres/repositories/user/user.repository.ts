import { Injectable } from "@nestjs/common";
import { IsNull, Repository } from "typeorm";
import { UserEntity } from "../../entities";
import { IUserRepository } from "./user.repository.interface";
import { DataSource } from "typeorm/browser";

@Injectable()
export class UserRepository
  extends Repository<UserEntity>
    implements IUserRepository{
      constructor(
        private readonly dataSource: DataSource
      ){
        super(UserEntity, dataSource.createEntityManager());
      }

    async findByMail(mail: string): Promise<UserEntity | null> {
        return this.findOne({
          where: {
            mail
          }
        });
    }

    async findActiveByMail(mail: string): Promise<UserEntity | null> {
        return this.findOne({
          where: {
            mail,
            deactivatedAt: IsNull() 
          }
        });
    }
}
