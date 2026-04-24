import 'dotenv/config';
import { PrismaClient } from '../generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';
const adapter = new PrismaPg({ connectionString: process.env['DATABASE_URL'] });
const prisma = new PrismaClient({ adapter });
async function main() {
    const email = process.argv[2];
    if (!email) {
        console.error('Uso: npm run prisma:promote-admin <email>');
        process.exit(1);
    }
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
        console.error(`Usuário com e-mail "${email}" não encontrado.`);
        process.exit(1);
    }
    const role = await prisma.role.findUnique({ where: { name: 'ADMIN' } });
    if (!role) {
        console.error('Role "ADMIN" não encontrada. Execute: npm run prisma:seed');
        process.exit(1);
    }
    await prisma.userRole.upsert({
        where: { userId_roleId: { userId: user.id, roleId: role.id } },
        create: { userId: user.id, roleId: role.id },
        update: {},
    });
    console.log(`✔ Usuário "${email}" promovido a ADMIN com sucesso.`);
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(() => prisma.$disconnect());
//# sourceMappingURL=promote-admin.js.map