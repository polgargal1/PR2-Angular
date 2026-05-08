npx ng generate service core/services/auth --skip-tests
npx ng generate service core/services/product --skip-tests
npx ng generate service core/services/category --skip-tests
npx ng generate service core/services/order --skip-tests
npx ng generate service core/services/cart --skip-tests

npx ng generate guard core/guards/auth --skip-tests --functional=false
npx ng generate guard core/guards/admin --skip-tests --functional=false

npx ng generate interceptor core/interceptors/auth --skip-tests --functional=false

npx ng generate component shared/components/navbar --skip-tests
npx ng generate component features/home --skip-tests
npx ng generate component features/catalog --skip-tests
npx ng generate component features/product-detail --skip-tests
npx ng generate component features/cart --skip-tests
npx ng generate component features/auth/login --skip-tests
npx ng generate component features/auth/register --skip-tests
npx ng generate component features/admin/admin-products --skip-tests
npx ng generate component features/admin/admin-orders --skip-tests
npx ng generate component features/user/my-orders --skip-tests
