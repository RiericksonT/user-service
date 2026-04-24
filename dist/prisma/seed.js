import 'dotenv/config';
import { PrismaClient } from '../generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';
const adapter = new PrismaPg({ connectionString: process.env['DATABASE_URL'] });
const prisma = new PrismaClient({ adapter });
async function main() {
    const roles = [
        { name: 'USER', description: 'Usuário padrão' },
        { name: 'ADMIN', description: 'Administrador com acesso total' },
        { name: 'MANAGER', description: 'Gerente com acesso intermediário' },
    ];
    for (const role of roles) {
        await prisma.role.upsert({
            where: { name: role.name },
            create: role,
            update: { description: role.description },
        });
        console.log(`✔ Role "${role.name}" criada/atualizada`);
    }
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(() => prisma.$disconnect());
//# sourceMappingURL=seed.js.map