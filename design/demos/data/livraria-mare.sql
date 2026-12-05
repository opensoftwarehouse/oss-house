-- MySQL dump 10.13  Distrib 8.0.35
-- Host: localhost    Database: livraria_mare

/*!40101 SET NAMES utf8mb4 */;

DROP TABLE IF EXISTS `autores`;
CREATE TABLE `autores` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nome` varchar(80) NOT NULL,
  `pais` varchar(40) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `autores` VALUES
(1,'Helena Duarte','Brasil'),
(2,'Marcos Albuquerque','Portugal'),
(3,'Iris Valente','Brasil'),
(4,'Tomas Reis','Angola'),
(5,'Clara Nogueira','Brasil'),
(6,'Otavio Prado','Mocambique');

DROP TABLE IF EXISTS `livros`;
CREATE TABLE `livros` (
  `id` int NOT NULL AUTO_INCREMENT,
  `titulo` varchar(120) NOT NULL,
  `autor_id` int NOT NULL,
  `genero` varchar(30) DEFAULT NULL,
  `preco` decimal(8,2) NOT NULL,
  `estoque` int NOT NULL DEFAULT 0,
  `publicado_em` date DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `livros` VALUES
(1,'O Farol de Sal',1,'Romance',54.90,18,'2021-03-12'),
(2,'Mapas de Chuva',3,'Poesia',39.00,32,'2022-08-01'),
(3,'A Casa dos Ventos',2,'Romance',62.50,9,'2019-11-20'),
(4,'Cartas ao Rio',5,'Cronicas',47.80,14,'2023-05-09'),
(5,'Ultimo Trem para Lis',2,'Suspense',58.00,0,'2020-02-14'),
(6,'Brasa e Cinza',4,'Romance',66.90,7,'2018-09-30'),
(7,'Guia do Cafe Lento',5,'Nao ficcao',44.00,25,'2024-01-18'),
(8,'Sete Luas',6,'Fantasia',71.00,11,'2022-12-05'),
(9,'Quintal',3,'Poesia',36.50,40,'2023-10-27'),
(10,'A Biblioteca de Areia',1,'Fantasia',69.90,6,'2024-06-02'),
(11,'Pequeno Manual de Maresia',6,'Cronicas',42.00,20,'2021-07-16'),
(12,'Noite em Cabo Verde',4,'Suspense',55.50,13,'2020-10-08');

DROP TABLE IF EXISTS `pedidos`;
CREATE TABLE `pedidos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `livro_id` int NOT NULL,
  `cliente` varchar(60) NOT NULL,
  `quantidade` int NOT NULL,
  `status` varchar(20) NOT NULL,
  `feito_em` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `pedidos` VALUES
(1001,1,'Cliente Exemplo 01',2,'entregue','2025-02-03 10:14:00'),
(1002,7,'Cliente Exemplo 02',1,'entregue','2025-02-03 15:42:10'),
(1003,3,'Cliente Exemplo 03',1,'enviado','2025-02-04 09:05:31'),
(1004,2,'Cliente Exemplo 04',3,'entregue','2025-02-04 18:20:44'),
(1005,8,'Cliente Exemplo 05',1,'pendente','2025-02-05 11:00:02'),
(1006,10,'Cliente Exemplo 06',1,'enviado','2025-02-05 14:37:19'),
(1007,4,'Cliente Exemplo 07',2,'entregue','2025-02-06 08:51:07'),
(1008,9,'Cliente Exemplo 08',1,'cancelado','2025-02-06 16:12:55'),
(1009,12,'Cliente Exemplo 09',1,'pendente','2025-02-07 10:30:00'),
(1010,6,'Cliente Exemplo 10',1,'entregue','2025-02-07 19:44:23');
